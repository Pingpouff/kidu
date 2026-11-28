import { describe, it, expect } from 'vitest';
import { zipSync, strToU8 } from 'fflate';
import { parseEpub, resolvePath, EpubError } from '../features/stories/domain/epub';
import { pageParagraphs } from '../features/stories/domain/book';

// fflate tells files from folders with `instanceof Uint8Array`: under jsdom, TextEncoder
// returns another realm's Uint8Array, so bytes are built with fflate's own constructor.
const U8 = zipSync({}).constructor as Uint8ArrayConstructor;
const text = (s: string) => U8.from(strToU8(s));

/** A tiny picture-book EPUB (placeholder content only). */
function makeEpub({ mimetype = 'application/epub+zip', spine = true } = {}): Blob {
  const page = (body: string) =>
    `<?xml version="1.0" encoding="UTF-8"?><html xmlns="http://www.w3.org/1999/xhtml"><head><title>t</title></head><body>${body}</body></html>`;
  const pixel = U8.from([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]);
  const files: Record<string, Uint8Array> = {
    mimetype: text(mimetype),
    'META-INF/container.xml': text(
      '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OPS/book.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'
    ),
    'OPS/book.opf': text(`<?xml version="1.0"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="id">x</dc:identifier><dc:title>The little sun</dc:title><dc:language>en</dc:language></metadata>
  <manifest>
    <item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
    <item id="p1" href="text/one.xhtml" media-type="application/xhtml+xml"/>
    <item id="p2" href="text/two.xhtml" media-type="application/xhtml+xml"/>
    <item id="p3" href="text/three.xhtml" media-type="application/xhtml+xml"/>
    <item id="cover" href="img/cover.png" media-type="image/png" properties="cover-image"/>
    <item id="i1" href="img/sun%201.png" media-type="image/png"/>
  </manifest>
  <spine>${spine ? '<itemref idref="nav"/><itemref idref="p1"/><itemref idref="p2"/><itemref idref="p3"/>' : ''}</spine>
</package>`),
    'OPS/nav.xhtml': text(page('<nav><ol><li>1</li></ol></nav>')),
    'OPS/text/one.xhtml': text(
      page('<h1>The little sun</h1><figure><img src="../img/sun%201.png" alt="A sun"/></figure><p>Once upon a time,<br/>  a little   sun.</p><p>— One more game!</p>')
    ),
    'OPS/text/two.xhtml': text(page('<p>Only words here.</p>')),
    'OPS/text/three.xhtml': text(page('<div>nothing to read</div>')),
    'OPS/img/cover.png': pixel,
    'OPS/img/sun 1.png': pixel,
  };
  return new Blob([zipSync(files)]);
}

const code = async (p: Promise<unknown>) => {
  try {
    await p;
    return 'ok';
  } catch (e) {
    return e instanceof EpubError ? e.code : String(e);
  }
};

describe('Picture-book EPUB', () => {
  it('reads the title, the pages in spine order, their picture and text', async () => {
    const book = await parseEpub(makeEpub());
    expect(book.title).toBe('The little sun');
    expect(book.language).toBe('en');
    // nav and the page with neither picture nor text are skipped
    expect(book.pages).toHaveLength(2);
    expect(book.pages[0].text).toBe('Once upon a time,\na little sun.\n\n— One more game!');
    expect(book.pages[0].alt).toBe('A sun');
    expect(book.pages[0].image?.type).toBe('image/png');
    expect(book.pages[0].image?.size).toBe(7);
    expect(book.pages[1]).toEqual({ text: 'Only words here.' });
    expect(book.cover?.type).toBe('image/png');
  });

  it('refuses files that are not picture books', async () => {
    expect(await code(parseEpub(new Blob(['hello'])))).toBe('not_epub');
    expect(await code(parseEpub(new Blob([zipSync({ 'a.txt': text('x') })])))).toBe('not_epub');
    expect(await code(parseEpub(makeEpub({ spine: false })))).toBe('no_pages');
  });

  it('resolves relative paths and splits paragraphs', () => {
    expect(resolvePath('OPS/text/one.xhtml', '../img/sun%201.png#x')).toBe('OPS/img/sun 1.png');
    expect(resolvePath('content.opf', 'page.xhtml')).toBe('page.xhtml');
    expect(pageParagraphs('a\nb\n\n c \n\n\n')).toEqual([['a', 'b'], ['c']]);
  });
});
