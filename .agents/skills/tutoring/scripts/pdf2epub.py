#!/usr/bin/env python3
"""Turn a PDF book into a plain EPUB that .agents/skills/tutoring/scripts/bookindex.py can index.

bookindex.py reads EPUBs only and uses the standard library alone. PDFs (often
scanned books with an OCR text layer) are converted once with this script, which
needs PyMuPDF. The EPUB is written next to the PDF, so `bookindex.py build` picks
it up like any other book.

Usage (run from the project folder):

  python3 -I .agents/skills/tutoring/scripts/pdf2epub.py data/books/<collection>/book_N.pdf

Chapters come from a sidecar file next to the PDF, `book_N.chapters.tsv`:

  # title<TAB>author<TAB>year          (first non-comment line: book metadata)
  <first PDF page, 0-based><TAB><chapter title>
  ...

Without a sidecar, the PDF's own outline (bookmarks, level 1) is used. Pages
before the first chapter become "Front matter". Formulas in scanned books come
out garbled: use the index to find sections, not to copy mathematics.
"""

from __future__ import annotations

import html
import re
import site
import sys
import uuid
import zipfile
from pathlib import Path

# -I hides the user site-packages, where PyMuPDF is installed. Add it back
# explicitly; the current directory stays off the path.
sys.path.append(site.getusersitepackages())
try:
    import pymupdf
except ImportError:
    sys.exit("PyMuPDF is missing: pip install --user pymupdf")

# A numbered section heading: "1.4 Prime numbers", "§3 The ring", "*1 The Ring".
HEADING = re.compile(r"^(?:[§*]\s*\d+|\d{1,2}\.\d{1,2})\s+[A-Z][^.]{2,80}$")
PAGE_NO = re.compile(r"^[\divxlc]{1,4}$", re.I)


def read_spec(pdf: Path, doc) -> tuple[dict, list[tuple[int, str]]]:
    meta = {"title": doc.metadata.get("title") or pdf.stem,
            "author": doc.metadata.get("author") or "", "year": ""}
    spec = pdf.with_suffix(".chapters.tsv")
    if not spec.exists():
        starts = [(page - 1, title.strip()) for level, title, page in doc.get_toc() if level == 1]
        return meta, starts
    starts, first = [], True
    for line in spec.read_text(encoding="utf8").splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        cols = line.split("\t")
        if first:
            meta = {"title": cols[0], "author": cols[1] if len(cols) > 1 else "",
                    "year": cols[2] if len(cols) > 2 else ""}
            first = False
            continue
        starts.append((int(cols[0]), cols[1].strip()))
    return meta, starts


def page_blocks(page) -> list[tuple[str, str]]:
    """Paragraphs of one page as (kind, text), without running heads and page numbers."""
    raw = [b for b in page.get_text("blocks") if b[6] == 0]
    texts = [re.sub(r"\s+", " ", b[4]).strip() for b in raw]
    texts = [t for t in texts if t]
    # Running head or page number: short blocks at the very top or bottom.
    while texts and (PAGE_NO.match(texts[0]) or len(texts[0].split()) <= 8 and len(texts) > 1
                     and not HEADING.match(texts[0])):
        texts.pop(0)
        break
    if texts and PAGE_NO.match(texts[-1]):
        texts.pop()
    return [("h" if HEADING.match(t) else "p", t) for t in texts]


def xhtml(title: str, blocks: list[tuple[str, str]]) -> str:
    body = [f"<h1>{html.escape(title)}</h1>"]
    for kind, text in blocks:
        tag = "h3" if kind == "h" else "p"
        body.append(f"<{tag}>{html.escape(text)}</{tag}>")
    return ('<?xml version="1.0" encoding="utf-8"?>\n<html xmlns="http://www.w3.org/1999/xhtml">'
            f"<head><title>{html.escape(title)}</title></head><body>\n" + "\n".join(body) + "\n</body></html>")


def convert(pdf: Path) -> Path:
    doc = pymupdf.open(pdf)
    meta, starts = read_spec(pdf, doc)
    if not starts:
        sys.exit(f"No chapters: write {pdf.with_suffix('.chapters.tsv').name} (see --help)")
    starts.sort()
    if starts[0][0] > 0:
        starts.insert(0, (0, "Front matter"))

    chapters = []
    for i, (first, title) in enumerate(starts):
        last = starts[i + 1][0] if i + 1 < len(starts) else len(doc)
        blocks = [b for p in range(first, last) for b in page_blocks(doc[p])]
        chapters.append((title, blocks))

    out = pdf.with_suffix(".epub")
    with zipfile.ZipFile(out, "w") as z:
        z.writestr(zipfile.ZipInfo("mimetype"), "application/epub+zip")
        z.writestr("META-INF/container.xml",
                   '<?xml version="1.0"?><container version="1.0" '
                   'xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles>'
                   '<rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>'
                   "</rootfiles></container>")
        items, refs, points = [], [], []
        for n, (title, blocks) in enumerate(chapters, 1):
            name = f"ch{n:03d}.xhtml"
            z.writestr(f"OEBPS/{name}", xhtml(title, blocks))
            items.append(f'<item id="c{n}" href="{name}" media-type="application/xhtml+xml"/>')
            refs.append(f'<itemref idref="c{n}"/>')
            points.append(f'<navPoint id="n{n}" playOrder="{n}"><navLabel><text>{html.escape(title)}'
                          f'</text></navLabel><content src="{name}"/></navPoint>')
        z.writestr("OEBPS/toc.ncx",
                   '<?xml version="1.0" encoding="utf-8"?><ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" '
                   'version="2005-1"><navMap>' + "".join(points) + "</navMap></ncx>")
        z.writestr("OEBPS/content.opf",
                   '<?xml version="1.0" encoding="utf-8"?><package xmlns="http://www.idpf.org/2007/opf" '
                   'version="2.0" unique-identifier="id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/">'
                   f'<dc:identifier id="id">urn:uuid:{uuid.uuid5(uuid.NAMESPACE_URL, str(pdf.name))}</dc:identifier>'
                   f"<dc:title>{html.escape(meta['title'])}</dc:title>"
                   f"<dc:creator>{html.escape(meta['author'])}</dc:creator>"
                   f"<dc:date>{html.escape(meta['year'])}</dc:date><dc:language>en</dc:language></metadata>"
                   '<manifest><item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>'
                   + "".join(items) + '</manifest><spine toc="ncx">' + "".join(refs) + "</spine></package>")
    words = sum(len(t.split()) for _, b in chapters for _, t in b)
    print(f"{out.name}: {meta['title'][:60]} · {len(chapters)} chapters · {words:,} words")
    return out


if __name__ == "__main__":
    if len(sys.argv) < 2 or sys.argv[1] in ("-h", "--help"):
        sys.exit(__doc__)
    for arg in sys.argv[1:]:
        convert(Path(arg))
