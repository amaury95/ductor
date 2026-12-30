#!/usr/bin/env python3
"""Book index: search source books without reading them whole.

Zero dependencies (Python 3.10+ stdlib + SQLite FTS5). Each EPUB is split into
chapters (from its table of contents) and ~220-word passages on paragraph
boundaries, then indexed with BM25 full-text search (Porter stemming).

Usage (run from the project folder):

  python3 -I .agents/skills/tutoring/scripts/bookindex.py build  <collection>          # (re)build the index
  python3 -I .agents/skills/tutoring/scripts/bookindex.py books  <collection>          # list books
  python3 -I .agents/skills/tutoring/scripts/bookindex.py toc    <collection> [book_N] # chapters + passage ids
  python3 -I .agents/skills/tutoring/scripts/bookindex.py search <collection> "query" [--book book_N] [-k 8]
  python3 -I .agents/skills/tutoring/scripts/bookindex.py show   <collection> <passage_id> [--context 1]
  python3 -I .agents/skills/tutoring/scripts/bookindex.py chapter <collection> book_N <chapter_no>

<collection> is a folder name under data/books/, e.g. social/communication_mastery.
Books live in data/books/<collection>/book_N.epub (git-ignored, never deployed).
The index is written to data/books-index/<collection>/ (git-ignored as well).

Search syntax is SQLite FTS5: plain words are ANDed; use OR, "exact phrase",
prefix* and NEAR(a b, 10). Plain multi-word queries that return nothing are
retried automatically as OR queries.
"""

from __future__ import annotations

import argparse
import html
import json
import posixpath
import re
import sqlite3
import sys
import zipfile
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
BOOKS = ROOT / "data" / "books"
INDEX = ROOT / "data" / "books-index"
TARGET_WORDS = 220
MIN_CHAPTER_WORDS = 60
# Chapters kept readable (show/chapter) but left out of search results.
BACK_MATTER = re.compile(
    r"^(index|notes|acknowledg|copyright|credits|about the (author|publisher)|also by|contents|"
    r"cover|title page|dedication|front matter|history of collins|classic literature)",
    re.I,
)

BLOCK_TAGS = {
    "p", "div", "li", "h1", "h2", "h3", "h4", "h5", "h6", "blockquote",
    "tr", "section", "article", "br", "dd", "dt", "figcaption", "pre",
}


class TextExtractor(HTMLParser):
    """Turn XHTML into paragraphs, remembering ids so TOC anchors can split files."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.blocks: list[tuple[str, str]] = []  # (kind, text) kind: p | h
        self.anchors: dict[str, int] = {}  # element id -> block index
        self.buf: list[str] = []
        self.skip = 0
        self.heading = False

    def flush(self) -> None:
        text = re.sub(r"\s+", " ", "".join(self.buf)).strip()
        if text:
            self.blocks.append(("h" if self.heading else "p", text))
        self.buf = []

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "head"):
            self.skip += 1
            return
        if tag in BLOCK_TAGS:
            self.flush()
            self.heading = tag in ("h1", "h2", "h3")
        for name, value in attrs:
            if name == "id" and value:
                self.anchors.setdefault(value, len(self.blocks))

    def handle_endtag(self, tag):
        if tag in ("script", "style", "head"):
            self.skip = max(0, self.skip - 1)
            return
        if tag in BLOCK_TAGS:
            self.flush()
            self.heading = False

    def handle_data(self, data):
        if not self.skip:
            self.buf.append(data)

    def close(self):
        super().close()
        self.flush()


def read_epub(path: Path) -> dict:
    z = zipfile.ZipFile(path)
    container = z.read("META-INF/container.xml").decode("utf8", "ignore")
    opf_path = re.search(r'full-path="([^"]+)"', container).group(1)
    opf_dir = posixpath.dirname(opf_path)
    opf = z.read(opf_path).decode("utf8", "ignore")

    def meta(tag):
        found = re.findall(rf"<dc:{tag}[^>]*>(.*?)</dc:{tag}>", opf, re.S)
        return [html.unescape(re.sub(r"<[^>]+>", "", f)).strip() for f in found]

    def resolve(href):
        href = html.unescape(href.split("#")[0])
        from urllib.parse import unquote
        return posixpath.normpath(posixpath.join(opf_dir, unquote(href)))

    manifest = {}
    for m in re.finditer(r"<item\b[^>]*>", opf):
        tag = m.group(0)
        mid = re.search(r'\bid="([^"]+)"', tag)
        href = re.search(r'\bhref="([^"]+)"', tag)
        mtype = re.search(r'media-type="([^"]+)"', tag)
        props = re.search(r'properties="([^"]+)"', tag)
        if mid and href:
            manifest[mid.group(1)] = {
                "href": resolve(href.group(1)),
                "type": mtype.group(1) if mtype else "",
                "props": props.group(1) if props else "",
            }
    spine = [
        manifest[i]["href"]
        for i in re.findall(r'<itemref\b[^>]*idref="([^"]+)"', opf)
        if i in manifest
    ]

    # Table of contents: EPUB3 nav first, then NCX.
    toc: list[tuple[str, str, str]] = []  # (title, file, fragment)
    nav = next((m for m in manifest.values() if "nav" in m["props"].split()), None)
    ncx = next((m for m in manifest.values() if m["type"] == "application/x-dtbncx+xml"), None)
    if ncx:
        doc = z.read(ncx["href"]).decode("utf8", "ignore")
        navmap = re.search(r"<navMap>(.*?)</navMap>", doc, re.S)  # skip pageList
        doc = navmap.group(1) if navmap else doc
        base = posixpath.dirname(ncx["href"])
        for point in re.finditer(
            r"<navLabel>\s*<text>(.*?)</text>\s*</navLabel>\s*<content[^>]*src=\"([^\"]+)\"",
            doc,
            re.S,
        ):
            title = html.unescape(html.unescape(re.sub(r"<[^>]+>|\s+", " ", point.group(1)))).strip()
            src = point.group(2)
            frag = src.split("#")[1] if "#" in src else ""
            from urllib.parse import unquote
            file = posixpath.normpath(posixpath.join(base, unquote(src.split("#")[0])))
            toc.append((title, file, frag))
    elif nav:
        doc = z.read(nav["href"]).decode("utf8", "ignore")
        base = posixpath.dirname(nav["href"])
        tocpart = re.search(r'<nav[^>]*toc[^>]*>(.*?)</nav>', doc, re.S)
        for a in re.finditer(r'<a[^>]*href="([^"]+)"[^>]*>(.*?)</a>', tocpart.group(1) if tocpart else doc, re.S):
            title = html.unescape(re.sub(r"<[^>]+>|\s+", " ", a.group(2))).strip()
            src = a.group(1)
            frag = src.split("#")[1] if "#" in src else ""
            from urllib.parse import unquote
            file = posixpath.normpath(posixpath.join(base, unquote(src.split("#")[0])))
            toc.append((title, file, frag))

    # Extract every spine file into blocks.
    files = {}
    for href in spine:
        try:
            raw = z.read(href).decode("utf8", "ignore")
        except KeyError:
            continue
        parser = TextExtractor()
        parser.feed(raw)
        parser.close()
        files[href] = parser

    # Sequence of (global_block_index) markers where chapters start.
    order = []  # list of (file, block) flattened
    offsets = {}
    for href in spine:
        if href in files:
            offsets[href] = len(order)
            order.extend((href, b) for b in files[href].blocks)

    starts = []
    toc = [t for t in toc if not re.fullmatch(r"[ivxlcdm\d]+", t[0].lower())]  # page numbers
    for title, file, frag in toc:
        if file not in offsets:
            continue
        local = files[file].anchors.get(frag, 0) if frag else 0
        starts.append((offsets[file] + local, title))
    starts = sorted({s: t for s, t in reversed(starts)}.items())  # first title per position wins
    if not starts or starts[0][0] != 0:
        starts.insert(0, (0, "Front matter"))

    chapters = []
    for i, (start, title) in enumerate(starts):
        end = starts[i + 1][0] if i + 1 < len(starts) else len(order)
        blocks = [order[j][1] for j in range(start, end)]
        words = sum(len(t.split()) for _, t in blocks)
        chapters.append({"title": title, "blocks": blocks, "words": words})

    # Merge tiny chapters (TOC entries for epigraphs, part titles) into the next one.
    merged = []
    carry = None
    for ch in chapters:
        if carry:
            ch = {
                "title": carry["title"] + " / " + ch["title"] if carry["words"] else ch["title"],
                "blocks": carry["blocks"] + ch["blocks"],
                "words": carry["words"] + ch["words"],
            }
            carry = None
        if ch["words"] < MIN_CHAPTER_WORDS:
            carry = ch
        else:
            merged.append(ch)
    if carry:
        if merged:
            merged[-1]["blocks"] += carry["blocks"]
            merged[-1]["words"] += carry["words"]
        else:
            merged.append(carry)

    return {
        "title": (meta("title") or ["?"])[0],
        "authors": meta("creator"),
        "year": (meta("date") or [""])[0][:4],
        "chapters": merged,
    }


def passages(blocks: list[tuple[str, str]]):
    """Split a chapter into ~TARGET_WORDS passages on paragraph boundaries.

    Each passage remembers the nearest heading above it, as its section."""
    out, buf, count, section = [], [], 0, ""
    for kind, text in blocks:
        if kind == "h":
            if buf:
                out.append((section, "\n\n".join(buf)))
                buf, count = [], 0
            section = text[:120]
            continue
        n = len(text.split())
        if buf and count + n > TARGET_WORDS * 1.4:
            out.append((section, "\n\n".join(buf)))
            buf, count = [], 0
        buf.append(text)
        count += n
        if count >= TARGET_WORDS:
            out.append((section, "\n\n".join(buf)))
            buf, count = [], 0
    if buf:
        out.append((section, "\n\n".join(buf)))
    return out


def db_path(collection: str) -> Path:
    return INDEX / collection / "index.sqlite"


def connect(collection: str) -> sqlite3.Connection:
    path = db_path(collection)
    if not path.exists():
        sys.exit(f"No index for {collection}. Run: python3 -I .agents/skills/tutoring/scripts/bookindex.py build {collection}")
    return sqlite3.connect(path)


def build(collection: str) -> None:
    src = BOOKS / collection
    books = sorted(src.glob("book_*.epub"), key=lambda p: int(re.sub(r"\D", "", p.stem) or 0))
    if not books:
        sys.exit(f"No book_N.epub files in {src}")
    out = INDEX / collection
    out.mkdir(parents=True, exist_ok=True)
    path = db_path(collection)
    if path.exists():
        path.unlink()
    db = sqlite3.connect(path)
    db.executescript(
        """
        CREATE TABLE books(book TEXT PRIMARY KEY, title TEXT, authors TEXT, year TEXT, words INT);
        CREATE TABLE chapters(book TEXT, no INT, title TEXT, words INT, first_id TEXT, last_id TEXT);
        CREATE TABLE passages(id TEXT PRIMARY KEY, book TEXT, chapter INT, seq INT, section TEXT, words INT, text TEXT);
        CREATE VIRTUAL TABLE fts USING fts5(id UNINDEXED, book UNINDEXED, chapter_title, section, text,
            tokenize='porter unicode61');
        """
    )
    catalog = [f"# Book index · {collection}\n",
               "Generated by `.agents/skills/tutoring/scripts/bookindex.py build`. Passage ids are `bN.cCC.PPP` "
               "(book, chapter, passage). Use `search`, `show` and `chapter` to read.\n"]
    for bpath in books:
        bid = bpath.stem
        short = "b" + re.sub(r"\D", "", bid)
        info = read_epub(bpath)
        total = sum(c["words"] for c in info["chapters"])
        db.execute("INSERT INTO books VALUES(?,?,?,?,?)",
                   (bid, info["title"], "; ".join(info["authors"]), info["year"], total))
        catalog.append(f"\n## {bid} · {info['title']}\n\n{'; '.join(info['authors'])} · {total:,} words\n")
        catalog.append("| ch | title | words | passages |\n|---|---|---|---|")
        for cno, ch in enumerate(info["chapters"], 1):
            parts = passages(ch["blocks"])
            ids = []
            for seq, (section, text) in enumerate(parts, 1):
                pid = f"{short}.c{cno:02d}.{seq:03d}"
                ids.append(pid)
                db.execute("INSERT INTO passages VALUES(?,?,?,?,?,?,?)",
                           (pid, bid, cno, seq, section, len(text.split()), text))
                if not BACK_MATTER.match(ch["title"]):
                    db.execute("INSERT INTO fts VALUES(?,?,?,?,?)", (pid, bid, ch["title"], section, text))
            db.execute("INSERT INTO chapters VALUES(?,?,?,?,?,?)",
                       (bid, cno, ch["title"], ch["words"], ids[0] if ids else "", ids[-1] if ids else ""))
            span = f"{ids[0]}–{ids[-1]}" if ids else "-"
            catalog.append(f"| {cno} | {ch['title'][:90]} | {ch['words']:,} | {span} |")
        print(f"{bid}: {info['title'][:60]} · {len(info['chapters'])} chapters · {total:,} words")
    db.commit()
    (out / "catalog.md").write_text("\n".join(catalog) + "\n", encoding="utf8")
    print(f"Index: {path.relative_to(ROOT)}\nCatalog: {(out / 'catalog.md').relative_to(ROOT)}")


def as_or(query: str) -> str:
    words = re.findall(r"[\w']+", query)
    return " OR ".join(f'"{w}"' for w in words)


def search(collection: str, query: str, book: str | None, k: int, as_json: bool) -> None:
    db = connect(collection)
    sql = (
        "SELECT f.id, f.book, f.chapter_title, f.section, "
        "snippet(fts, 4, '[', ']', ' … ', 40), bm25(fts, 0, 0, 2.0, 2.0, 1.0) AS score "
        "FROM fts f WHERE fts MATCH ? " + ("AND f.book = ? " if book else "") +
        "ORDER BY score LIMIT ?"
    )

    def run(q):
        args = [q] + ([book] if book else []) + [k]
        return db.execute(sql, args).fetchall()

    try:
        rows = run(query)
    except sqlite3.OperationalError:
        rows = []
    retried = False
    if not rows:
        rows, retried = run(as_or(query)), True
    if as_json:
        print(json.dumps([dict(zip(["id", "book", "chapter", "section", "snippet", "score"], r)) for r in rows],
                         ensure_ascii=False, indent=1))
        return
    if retried:
        print(f"(no passage matched all words; showing OR matches)\n")
    for pid, bk, ch, sec, snip, score in rows:
        where = ch + (f" › {sec}" if sec and sec not in ch else "")
        print(f"{pid}  {bk} · {where[:100]}\n    {snip}\n")
    if not rows:
        print("No matches.")


def show(collection: str, pid: str, context: int) -> None:
    db = connect(collection)
    row = db.execute("SELECT book, chapter, seq FROM passages WHERE id=?", (pid,)).fetchone()
    if not row:
        sys.exit(f"Unknown passage {pid}")
    bk, ch, seq = row
    title = db.execute("SELECT title FROM books WHERE book=?", (bk,)).fetchone()[0]
    chtitle = db.execute("SELECT title FROM chapters WHERE book=? AND no=?", (bk, ch)).fetchone()[0]
    print(f"# {bk} · {title}\n## ch {ch} · {chtitle}\n")
    for pid2, sec, text in db.execute(
        "SELECT id, section, text FROM passages WHERE book=? AND chapter=? AND seq BETWEEN ? AND ? ORDER BY seq",
        (bk, ch, seq - context, seq + context),
    ):
        mark = "▶ " if pid2 == pid else ""
        print(f"--- {mark}{pid2}{' · ' + sec if sec else ''}\n{text}\n")


def toc(collection: str, book: str | None) -> None:
    db = connect(collection)
    for bk, title, authors, words in db.execute(
        "SELECT book, title, authors, words FROM books" + (" WHERE book=?" if book else ""),
        (book,) if book else (),
    ):
        print(f"\n{bk} · {title} · {authors} · {words:,} words")
        for no, ct, w, a, b in db.execute(
            "SELECT no, title, words, first_id, last_id FROM chapters WHERE book=? ORDER BY no", (bk,)
        ):
            print(f"  {no:>3}  {ct[:80]:<80} {w:>6,}w  {a}–{b}")


def books_list(collection: str) -> None:
    db = connect(collection)
    for row in db.execute("SELECT book, title, authors, year, words FROM books"):
        print("{} · {} · {} · {} · {:,} words".format(*row))


def chapter(collection: str, book: str, no: int) -> None:
    db = connect(collection)
    t = db.execute("SELECT title FROM chapters WHERE book=? AND no=?", (book, no)).fetchone()
    if not t:
        sys.exit("Unknown chapter")
    print(f"# {book} · ch {no} · {t[0]}\n")
    for pid, sec, text in db.execute(
        "SELECT id, section, text FROM passages WHERE book=? AND chapter=? ORDER BY seq", (book, no)
    ):
        print(f"--- {pid}{' · ' + sec if sec else ''}\n{text}\n")


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)
    b = sub.add_parser("build"); b.add_argument("collection")
    bl = sub.add_parser("books"); bl.add_argument("collection")
    t = sub.add_parser("toc"); t.add_argument("collection"); t.add_argument("book", nargs="?")
    s = sub.add_parser("search"); s.add_argument("collection"); s.add_argument("query")
    s.add_argument("--book"); s.add_argument("-k", type=int, default=8); s.add_argument("--json", action="store_true")
    sh = sub.add_parser("show"); sh.add_argument("collection"); sh.add_argument("id")
    sh.add_argument("--context", type=int, default=0)
    c = sub.add_parser("chapter"); c.add_argument("collection"); c.add_argument("book"); c.add_argument("no", type=int)
    a = p.parse_args()
    if a.cmd == "build":
        build(a.collection)
    elif a.cmd == "books":
        books_list(a.collection)
    elif a.cmd == "toc":
        toc(a.collection, a.book)
    elif a.cmd == "search":
        search(a.collection, a.query, a.book, a.k, a.json)
    elif a.cmd == "show":
        show(a.collection, a.id, a.context)
    elif a.cmd == "chapter":
        chapter(a.collection, a.book, a.no)


if __name__ == "__main__":
    main()
