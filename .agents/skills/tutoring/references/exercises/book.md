# Book

An EPUB to read inside the app. It keeps the learner's place, and the log says how far they got. There is no input: give the EPUB file.

```bash
node .agents/skills/tutoring/scripts/add-book.mjs es/beginner/short-stories/read --topic-title "Short stories" --title "Read · Short stories" --file ./stories.epub --intro "Read a chapter, then practise it."
```

- `--file` is copied next to the exercise under `content/`. It must be a real EPUB; rebuild a PDF as an EPUB first.
- `--intro` is optional text beside the download button.
- **Publish only what the owner chose for the course.** Books are copyrighted, and their originals stay in `data/books/`.
- **Only EPUBs built here or fully trusted:** the reader can't block scripts inside a book.
- Mark text in the language being learned with `lang`, such as `<p lang="es">`: it gets the word font.
- Give each chapter its own file and contents entry, so the log can name it.
- Replacing the text of a published book moves every saved place.
