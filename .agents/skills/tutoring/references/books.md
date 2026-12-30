# Book index

Search the source books without reading them whole. [bookindex.py](../scripts/bookindex.py) uses only the Python standard library plus SQLite FTS5 (BM25 ranking, Porter stemming), so there's nothing to install.

## Layout

```text
data/books/<collection>/book_N.epub         the books (git-ignored, never deployed)
data/books/<collection>/book_N.pdf          a PDF original, converted to book_N.epub by pdf2epub.py
data/books/<collection>/book_N.chapters.tsv its chapter list (first PDF page of each chapter) for the conversion
data/books-index/<collection>/index.sqlite  the index (git-ignored, rebuildable)
data/books-index/<collection>/catalog.md    every book's chapters with word counts and passage ranges
content/<language>/<level>/books              optional symlink → data/books/<collection> (skipped by make encrypt)
```

A collection is named `<language>/<level>`, like the course it's for. The course file lists its books. If a book isn't in the index yet, see [Adding a collection](#adding-a-collection).

## Commands

Run them from the root of the repository. `C` is the collection.

```bash
python3 -I .agents/skills/tutoring/scripts/bookindex.py build   $C                    # after adding or replacing a book
python3 -I .agents/skills/tutoring/scripts/bookindex.py books   $C                    # list books
python3 -I .agents/skills/tutoring/scripts/bookindex.py toc     $C [book_3]           # chapters + passage id ranges
python3 -I .agents/skills/tutoring/scripts/bookindex.py search  $C "two words" [--book book_4] [-k 8] [--json]
python3 -I .agents/skills/tutoring/scripts/bookindex.py show    $C b4.c04.004 --context 1   # a passage and its neighbours
python3 -I .agents/skills/tutoring/scripts/bookindex.py chapter $C book_4 4           # a whole chapter (use sparingly)
```

- **Passage IDs** are `b{book}.c{chapter}.{passage}`, about 220 words each, split at paragraph breaks and labelled with the nearest heading. They change only when the index is rebuilt with different books.
- **Search syntax** is SQLite FTS5: words are ANDed, and you can use `OR`, `"exact phrase"`, `prefix*` and `NEAR(a b, 10)`. If no passage has all the words, the search is retried with OR (and says so).
- Back matter (index, notes, copyright pages) can be read with `show`/`chapter` but is left out of search.

## How agents should use it

1. Start with `catalog.md` or `toc` to find the relevant chapters (the course file may name them).
2. `search` for each concept you'll teach, then `show --context 1` on the 2–4 best hits.
3. Look for chapter summaries and "Key takeaways": many chapters end with one (`search $C "key takeaways" --book book_3`). They're the cheapest way to get a chapter's points.
4. Paraphrase, and cite as `Author, Title (book_N), ch. X`. Don't paste passages into content.

## Adding a collection

Put `book_1.epub`, `book_2.epub`, … in `data/books/<collection>/` and run `build <collection>`.

**PDF books** are converted first. Write `book_N.chapters.tsv` next to `book_N.pdf` (format in the script's help; without it the PDF's own bookmarks are used), then:

```bash
python3 -I .agents/skills/tutoring/scripts/pdf2epub.py data/books/$C/book_*.pdf   # needs PyMuPDF (pip install --user pymupdf)
python3 -I .agents/skills/tutoring/scripts/bookindex.py build $C
```

Scanned PDFs carry an OCR layer: prose is searchable, but formulas come out garbled. Use the index to find the section, not to copy mathematics. If the books must be reachable under `content/`, link them with a **symlink**, never a copy, so `make encrypt` doesn't publish them.
