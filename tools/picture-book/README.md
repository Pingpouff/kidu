# Picture-book EPUB builder

Turns photos of a paper picture book **you own** into a small EPUB 3 file
(one illustration + its text per page) that Kidu's **Histoires** reader can
import (Parent Mode → Histoires → Ajouter un livre). The EPUB also opens in
any ebook reader.

> **Never commit a book.** Published books are copyrighted and this repository
> and its site are public. Keep each book's photos, `book.json` and `.epub` in a
> private folder outside the repo (e.g. `~/Documents/Kidu/books/<book>/`).
> `.gitignore` blocks `*.epub` and `books/` as a safety net.

Requires Python 3.9+ and Pillow (`pip install pillow`).

## Steps

1. Photograph each double page flat, in good light, one photo per spread.
   Put the photos in a private folder with a `book.json` (see below).
2. `npm run book -- preview <book-dir>`: writes `out/preview-*.jpeg`, each
   rotated photo with a pixel grid (thick lines every 500 px), to read the
   coordinates of each illustration.
3. Fill `corners` for each page (the illustration's outline, TL → TR → BR → BL,
   in the rotated photo): the four points are flattened into a rectangle, which
   also straightens a tilted photo. Optional `crop` cuts inside that rectangle.
4. `npm run book -- pages <book-dir>`: check `out/page-N.jpeg`.
5. Type each page's text. `\n` = line break, a blank line = new paragraph.
   For `"language": "fr"`, French spacing is added (thin no-break space before
   `; : ! ?` and inside « »), and `'` becomes `’`.
6. `npm run book -- build <book-dir>` → `<book-dir>/<title-slug>.epub`, then
   copy it to the tablet and import it in Kidu.

`npm run book -- check <file.epub>` validates any EPUB against what the reader
needs. `npm run book -- selftest` builds `sample/` (placeholder content).

## book.json

```json
{
  "title": "My book",
  "language": "fr",
  "author": "optional",
  "cover": 1,
  "pages": [
    {
      "photo": "spread1.jpeg",
      "rotate": 90,
      "corners": [[15, 1166], [2122, 1122], [2151, 2900], [29, 2937]],
      "crop": [0, 0, 1800, 1500],
      "alt": "What the picture shows",
      "text": "First line.\n— A line of dialogue!"
    }
  ]
}
```

- `rotate`: degrees counter-clockwise (90 for a spread photographed sideways).
- `corners` / `size` / `crop` are optional: without them the whole photo is used.
- Two pages of the same spread simply point to the same `photo`.

## What the EPUB contains

EPUB 3, reflowable: `mimetype` (first, stored), `META-INF/container.xml`,
`OEBPS/content.opf` (title, language, cover image), `nav.xhtml`, one
`page-N.xhtml` per page (`<figure><img/></figure>` + `<p>` text) and a small
stylesheet. Images are JPEG, 1200 px wide at most, to stay light on old tablets.
