#!/usr/bin/env python3
"""
Picture-book EPUB builder for Kidu's "Histoires" reader.

Turns photos of a paper picture book you own into a small EPUB 3 file
(one illustration + its text per page), for private use on your own devices.
The book's photos, its book.json and the EPUB stay OUTSIDE the repository:
never commit a published book.

Usage:
  build_epub.py preview  <book-dir>   rotated photos with a pixel grid (read corners / crops)
  build_epub.py pages    <book-dir>   flattened + cropped illustrations in <book-dir>/out/
  build_epub.py build    <book-dir>   <book-dir>/<slug>.epub
  build_epub.py check    <file.epub>  validates an EPUB against the subset Kidu reads
  build_epub.py selftest              builds and checks tools/picture-book/sample

book.json:
  {
    "title": "…", "language": "fr", "author": "…",
    "cover": 1,                                  // page number used as cover (optional, default 1)
    "pages": [
      { "photo": "spread1.jpeg",                 // relative to book.json
        "rotate": 90,                            // degrees counter-clockwise (optional)
        "corners": [[x,y],[x,y],[x,y],[x,y]],    // page outline in the rotated photo: TL, TR, BR, BL (optional)
        "size": [w,h],                           // flattened page size in px (optional, from corners)
        "crop": [l,t,r,b],                       // illustration box in the flattened page (optional)
        "alt": "…",                              // image description (optional)
        "text": "line 1\\nline 2" }                // page text, \\n = line break; a blank line = new paragraph
    ]
  }

Requires Python 3.9+ and Pillow.
"""
from __future__ import annotations

import io
import json
import re
import sys
import unicodedata
import uuid
import zipfile
from datetime import datetime, timezone
from pathlib import Path
from xml.dom import minidom
from xml.sax.saxutils import escape

try:
    from PIL import Image, ImageDraw, ImageOps
except ImportError:  # pragma: no cover
    sys.exit("Pillow is required: pip install pillow")

MAX_WIDTH = 1200
JPEG_QUALITY = 82
HERE = Path(__file__).resolve().parent


# ---------------------------------------------------------------- images

def load_photo(book_dir: Path, page: dict) -> Image.Image:
    img = Image.open(book_dir / page["photo"])
    img = ImageOps.exif_transpose(img).convert("RGB")
    if page.get("rotate"):
        img = img.rotate(page["rotate"], expand=True)
    return img


def _dist(a, b) -> float:
    return ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) ** 0.5


def _solve(a: list[list[float]], b: list[float]) -> list[float]:
    """Gaussian elimination (8x8, no numpy needed)."""
    n = len(b)
    m = [row[:] + [b[i]] for i, row in enumerate(a)]
    for col in range(n):
        pivot = max(range(col, n), key=lambda r: abs(m[r][col]))
        m[col], m[pivot] = m[pivot], m[col]
        for r in range(n):
            if r != col:
                f = m[r][col] / m[col][col]
                for c in range(col, n + 1):
                    m[r][c] -= f * m[col][c]
    return [m[i][n] / m[i][i] for i in range(n)]


def flatten(img: Image.Image, corners: list, size: list | None) -> Image.Image:
    """Perspective-corrects the page outlined by corners (TL, TR, BR, BL)."""
    tl, tr, br, bl = corners
    w = int(size[0]) if size else int(max(_dist(tl, tr), _dist(bl, br)))
    h = int(size[1]) if size else int(max(_dist(tl, bl), _dist(tr, br)))
    dst = [(0, 0), (w, 0), (w, h), (0, h)]
    # Coefficients mapping output (x, y) to input pixels
    a, b = [], []
    for (x, y), (u, v) in zip(dst, corners):
        a.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.append(u)
        a.append([0, 0, 0, x, y, 1, -v * x, -v * y]); b.append(v)
    coeffs = _solve(a, b)
    return img.transform((w, h), Image.PERSPECTIVE, coeffs, Image.BICUBIC)


def tidy(img: Image.Image) -> Image.Image:
    """Light clean-up of a phone photo: white balance, contrast, size."""
    # Gray-world white balance, softened (keeps the book's own warm paper)
    r, g, b = img.split()
    means = [sum(ch.histogram()[i] * i for i in range(256)) / max(1, img.width * img.height) for ch in (r, g, b)]
    gray = sum(means) / 3
    chans = []
    for ch, mean in zip((r, g, b), means):
        factor = 1 + 0.6 * (gray / mean - 1) if mean else 1
        chans.append(ch.point(lambda p, f=factor: max(0, min(255, int(p * f)))))
    img = Image.merge("RGB", chans)
    img = ImageOps.autocontrast(img, cutoff=0.5)
    if img.width > MAX_WIDTH:
        img = img.resize((MAX_WIDTH, round(img.height * MAX_WIDTH / img.width)), Image.LANCZOS)
    return img


def page_image(book_dir: Path, page: dict) -> Image.Image:
    img = load_photo(book_dir, page)
    if page.get("corners"):
        img = flatten(img, page["corners"], page.get("size"))
    if page.get("crop"):
        img = img.crop(tuple(page["crop"]))
    return tidy(img)


def jpeg_bytes(img: Image.Image) -> bytes:
    out = io.BytesIO()
    img.save(out, "JPEG", quality=JPEG_QUALITY, optimize=True, progressive=True)
    return out.getvalue()


def preview(book_dir: Path, book: dict) -> None:
    out = book_dir / "out"
    out.mkdir(exist_ok=True)
    done = set()
    for page in book["pages"]:
        key = (page["photo"], page.get("rotate", 0))
        if key in done:
            continue
        done.add(key)
        img = load_photo(book_dir, page)
        draw = ImageDraw.Draw(img)
        step = 100
        for x in range(0, img.width, step):
            draw.line([(x, 0), (x, img.height)], fill=(255, 0, 0) if x % 500 == 0 else (255, 160, 160), width=3 if x % 500 == 0 else 1)
            if x % 500 == 0:
                draw.text((x + 6, 6), str(x), fill=(255, 0, 0))
        for y in range(0, img.height, step):
            draw.line([(0, y), (img.width, y)], fill=(0, 0, 255) if y % 500 == 0 else (160, 160, 255), width=3 if y % 500 == 0 else 1)
            if y % 500 == 0:
                draw.text((6, y + 6), str(y), fill=(0, 0, 255))
        name = out / f"preview-{Path(page['photo']).stem}.jpeg"
        img.save(name, quality=80)
        print(name)


def pages(book_dir: Path, book: dict) -> None:
    out = book_dir / "out"
    out.mkdir(exist_ok=True)
    for i, page in enumerate(book["pages"], 1):
        name = out / f"page-{i}.jpeg"
        name.write_bytes(jpeg_bytes(page_image(book_dir, page)))
        print(name)


# ---------------------------------------------------------------- EPUB

def slugify(text: str) -> str:
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-") or "book"


def typography(text: str, lang: str) -> str:
    """French: narrow no-break space before ; : ! ? and inside « », so they never start a line."""
    if not lang.startswith("fr"):
        return text
    text = re.sub(r"[ \u00a0]*([;:!?»])", "\u202f\\1", text)
    text = re.sub(r"«[ \u00a0]*", "«\u202f", text)
    return text.replace("'", "\u2019")


def text_html(text: str, lang: str = "en") -> str:
    """Blank line = new paragraph, single newline = <br/>."""
    text = typography(text, lang)
    paragraphs = [p for p in re.split(r"\n\s*\n", text.strip()) if p.strip()]
    return "\n".join("    <p>" + "<br/>".join(escape(line.strip()) for line in p.split("\n")) + "</p>" for p in paragraphs)


XHTML = """<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="{lang}" lang="{lang}">
  <head>
    <meta charset="UTF-8"/>
    <title>{title}</title>
    <link rel="stylesheet" type="text/css" href="style.css"/>
  </head>
  <body>
{body}
  </body>
</html>
"""

CSS = """body { margin: 0; padding: 1em; font-family: sans-serif; text-align: center; }
figure { margin: 0 0 1em; }
img { max-width: 100%; max-height: 70vh; }
p { font-size: 1.3em; line-height: 1.5; margin: 0.4em 0; }
h1 { font-size: 1.8em; }
"""


def build_epub(book: dict, images: list[bytes], target: Path) -> Path:
    title = book["title"]
    lang = book.get("language", "fr")
    author = book.get("author", "")
    cover_index = int(book.get("cover", 1)) - 1
    ident = book.get("identifier") or f"urn:uuid:{uuid.uuid5(uuid.NAMESPACE_URL, 'kidu-book:' + title)}"
    modified = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    files: dict[str, bytes] = {}
    manifest, spine, nav = [], [], []
    for i, (page, image) in enumerate(zip(book["pages"], images), 1):
        img_name = f"images/page-{i}.jpeg"
        files[f"OEBPS/{img_name}"] = image
        props = ' properties="cover-image"' if i - 1 == cover_index else ""
        manifest.append(f'<item id="img{i}" href="{img_name}" media-type="image/jpeg"{props}/>')
        alt = escape(page.get("alt", ""), {'"': "&quot;"})
        body = f'    <figure><img src="{img_name}" alt="{alt}"/></figure>\n' + text_html(page.get("text", ""), lang)
        if i == 1:
            body = f"    <h1>{escape(title)}</h1>\n" + body
        files[f"OEBPS/page-{i}.xhtml"] = XHTML.format(lang=lang, title=escape(title), body=body).encode()
        manifest.append(f'<item id="p{i}" href="page-{i}.xhtml" media-type="application/xhtml+xml"/>')
        spine.append(f'<itemref idref="p{i}"/>')
        nav.append(f'      <li><a href="page-{i}.xhtml">{i}</a></li>')

    nav_body = '    <nav epub:type="toc" id="toc">\n      <h1>' + escape(title) + "</h1>\n      <ol>\n" + "\n".join(nav) + "\n      </ol>\n    </nav>"
    files["OEBPS/nav.xhtml"] = XHTML.format(lang=lang, title=escape(title), body=nav_body).encode()
    files["OEBPS/style.css"] = CSS.encode()
    manifest += [
        '<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>',
        '<item id="css" href="style.css" media-type="text/css"/>',
    ]
    creator = f"\n    <dc:creator>{escape(author)}</dc:creator>" if author else ""
    opf = f"""<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid" xml:lang="{lang}">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="bookid">{escape(ident)}</dc:identifier>
    <dc:title>{escape(title)}</dc:title>
    <dc:language>{lang}</dc:language>{creator}
    <meta property="dcterms:modified">{modified}</meta>
    <meta name="cover" content="img{cover_index + 1}"/>
  </metadata>
  <manifest>
    {chr(10).join('    ' + m for m in manifest).strip()}
  </manifest>
  <spine>
    {chr(10).join('    ' + s for s in spine).strip()}
  </spine>
</package>
"""
    files["OEBPS/content.opf"] = opf.encode()
    container = """<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>
"""
    with zipfile.ZipFile(target, "w") as z:
        # mimetype: first entry, stored (uncompressed), as the EPUB spec requires
        z.writestr(zipfile.ZipInfo("mimetype"), "application/epub+zip", compress_type=zipfile.ZIP_STORED)
        z.writestr("META-INF/container.xml", container, compress_type=zipfile.ZIP_DEFLATED)
        for name, data in files.items():
            kind = zipfile.ZIP_STORED if name.endswith(".jpeg") else zipfile.ZIP_DEFLATED
            z.writestr(name, data, compress_type=kind)
    return target


def check_epub(path: Path) -> list[str]:
    """Checks the subset Kidu's reader relies on. Returns the problems found."""
    problems = []
    with zipfile.ZipFile(path) as z:
        infos = z.infolist()
        if not infos or infos[0].filename != "mimetype" or infos[0].compress_type != zipfile.ZIP_STORED:
            problems.append("mimetype must be the first entry, stored")
        elif z.read("mimetype") != b"application/epub+zip":
            problems.append("wrong mimetype")
        if z.testzip():
            problems.append("corrupted entry")
        container = minidom.parseString(z.read("META-INF/container.xml"))
        opf_path = container.getElementsByTagName("rootfile")[0].getAttribute("full-path")
        base = opf_path.rsplit("/", 1)[0] + "/" if "/" in opf_path else ""
        opf = minidom.parseString(z.read(opf_path))
        items = {i.getAttribute("id"): i for i in opf.getElementsByTagName("item")}
        spine = [r.getAttribute("idref") for r in opf.getElementsByTagName("itemref")]
        if not opf.getElementsByTagName("dc:title"):
            problems.append("no dc:title")
        if not spine:
            problems.append("empty spine")
        names = set(z.namelist())
        for item in items.values():
            if base + item.getAttribute("href") not in names:
                problems.append(f"missing {item.getAttribute('href')}")
        for idref in spine:
            if idref not in items:
                problems.append(f"spine refers to unknown {idref}")
                continue
            doc = minidom.parseString(z.read(base + items[idref].getAttribute("href")))  # well-formed XHTML
            if not doc.getElementsByTagName("img"):
                problems.append(f"{idref} has no image")
        if not any("nav" in i.getAttribute("properties").split() for i in items.values()):
            problems.append("no nav document")
    return problems


# ---------------------------------------------------------------- CLI

def load_book(book_dir: Path) -> dict:
    return json.loads((book_dir / "book.json").read_text(encoding="utf-8"))


def build(book_dir: Path) -> Path:
    book = load_book(book_dir)
    images = [jpeg_bytes(page_image(book_dir, p)) for p in book["pages"]]
    target = build_epub(book, images, book_dir / f"{slugify(book['title'])}.epub")
    problems = check_epub(target)
    if problems:
        sys.exit("EPUB problems: " + "; ".join(problems))
    print(f"{target} ({target.stat().st_size // 1024} KB, {len(images)} pages)")
    return target


def selftest() -> None:
    sample = HERE / "sample"
    photo = sample / "photo.png"
    if not photo.exists():
        # A placeholder "photo": a tilted page on a table (no real book content)
        img = Image.new("RGB", (800, 600), (120, 110, 100))
        d = ImageDraw.Draw(img)
        d.polygon([(110, 60), (690, 90), (670, 560), (90, 530)], fill=(240, 236, 225))
        d.ellipse([(300, 180), (500, 380)], fill=(250, 200, 60))
        img.save(photo)
    target = build(sample)
    target.unlink()
    print("selftest ok")


def main(argv: list[str]) -> None:
    if len(argv) == 2 and argv[1] == "selftest":
        return selftest()
    if len(argv) != 3 or argv[1] not in {"preview", "pages", "build", "check"}:
        sys.exit(__doc__)
    cmd, target = argv[1], Path(argv[2]).expanduser()
    if cmd == "check":
        problems = check_epub(target)
        print("ok" if not problems else "\n".join(problems))
        sys.exit(1 if problems else 0)
    if cmd == "build":
        build(target)
    else:
        (preview if cmd == "preview" else pages)(target, load_book(target))


if __name__ == "__main__":
    main(sys.argv)
