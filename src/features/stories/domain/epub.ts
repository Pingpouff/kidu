import { unzipSync, strFromU8 } from 'fflate';
import type { ParsedBook, StoryPage } from './book';

/**
 * Reads a picture-book EPUB: every document of the spine is a page made of
 * its first image and its text. Not a general ebook reader: this is the
 * subset made by tools/picture-book (and most picture-book EPUBs).
 * Unzipped with fflate: DecompressionStream('deflate-raw') is missing on
 * Chrome < 103 (old tablets).
 */

export const MAX_BOOK_BYTES = 30 * 1024 * 1024;

export type EpubErrorCode = 'not_epub' | 'no_pages' | 'too_large';

export class EpubError extends Error {
  constructor(public readonly code: EpubErrorCode) {
    super(code);
    this.name = 'EpubError';
  }
}

const IMAGE_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  webp: 'image/webp',
  svg: 'image/svg+xml',
};

/** Resolves `href` against the folder of `from` ("OEBPS/page-1.xhtml" + "images/a.jpg"). */
export function resolvePath(from: string, href: string): string {
  const clean = decodeURIComponent(href.split('#')[0].split('?')[0]);
  if (clean.startsWith('/')) return clean.slice(1);
  const parts = from.split('/').slice(0, -1);
  for (const part of clean.split('/')) {
    if (part === '..') parts.pop();
    else if (part !== '.' && part !== '') parts.push(part);
  }
  return parts.join('/');
}

const byLocalName = (root: Document | Element, name: string) => Array.from(root.getElementsByTagNameNS('*', name));

function parseXml(text: string, type: DOMParserSupportedType = 'application/xml'): Document | null {
  const doc = new DOMParser().parseFromString(text, type);
  return doc.getElementsByTagName('parsererror').length > 0 ? null : doc;
}

/** Text of an element: `<br>` become line breaks, spaces collapsed. */
function elementText(el: Element): string {
  let out = '';
  el.childNodes.forEach((node) => {
    if (node.nodeType === 3) out += node.textContent ?? '';
    else if (node.nodeType === 1) {
      const child = node as Element;
      out += child.localName === 'br' ? '\n' : elementText(child);
    }
  });
  return out
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .join('\n')
    .trim();
}

function mediaType(path: string, declared?: string | null): string {
  if (declared?.startsWith('image/')) return declared;
  return IMAGE_TYPES[path.split('.').pop()?.toLowerCase() ?? ''] ?? 'application/octet-stream';
}

/** Bytes of a Blob (FileReader fallback: some environments lack Blob.arrayBuffer). */
function blobBytes(blob: Blob): Promise<Uint8Array> {
  if (typeof blob.arrayBuffer === 'function') return blob.arrayBuffer().then((b) => new Uint8Array(b));
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer));
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(blob);
  });
}

export async function parseEpub(file: Blob): Promise<ParsedBook> {
  if (file.size > MAX_BOOK_BYTES) throw new EpubError('too_large');
  let files: Record<string, Uint8Array>;
  try {
    files = unzipSync(await blobBytes(file));
  } catch {
    throw new EpubError('not_epub');
  }
  const read = (path: string) => (files[path] ? strFromU8(files[path]) : undefined);

  const container = read('META-INF/container.xml');
  const containerDoc = container ? parseXml(container) : null;
  const opfPath = containerDoc && byLocalName(containerDoc, 'rootfile')[0]?.getAttribute('full-path');
  const opfText = opfPath ? read(opfPath) : undefined;
  const opf = opfText ? parseXml(opfText) : null;
  if (!opfPath || !opf) throw new EpubError('not_epub');

  const items = new Map(
    byLocalName(opf, 'item').map((item) => [
      item.getAttribute('id') ?? '',
      {
        path: resolvePath(opfPath, item.getAttribute('href') ?? ''),
        type: item.getAttribute('media-type'),
        properties: (item.getAttribute('properties') ?? '').split(/\s+/),
      },
    ])
  );
  const imageBlob = (path: string, declared?: string | null): Blob | undefined =>
    files[path] ? new Blob([files[path]], { type: mediaType(path, declared) }) : undefined;
  const typeOf = (path: string) => [...items.values()].find((i) => i.path === path)?.type;

  const title = byLocalName(opf, 'title')[0]?.textContent?.trim() || '';
  const language = byLocalName(opf, 'language')[0]?.textContent?.trim() || undefined;

  const pages: StoryPage[] = [];
  for (const ref of byLocalName(opf, 'itemref')) {
    if (ref.getAttribute('linear') === 'no') continue;
    const item = items.get(ref.getAttribute('idref') ?? '');
    if (!item || item.properties.includes('nav')) continue;
    const source = read(item.path);
    if (!source) continue;
    const doc = parseXml(source, 'application/xhtml+xml') ?? new DOMParser().parseFromString(source, 'text/html');
    const body = byLocalName(doc, 'body')[0] ?? doc.documentElement;

    // First picture: <img src> or SVG <image href / xlink:href>
    const img = byLocalName(body, 'img')[0];
    const svgImage = byLocalName(body, 'image')[0];
    const href = img?.getAttribute('src') ?? svgImage?.getAttribute('href') ?? svgImage?.getAttributeNS('http://www.w3.org/1999/xlink', 'href');
    const imagePath = href ? resolvePath(item.path, href) : undefined;
    const image = imagePath ? imageBlob(imagePath, typeOf(imagePath)) : undefined;

    // Text: paragraphs and headings in reading order (the book title is on the cover already)
    const blocks = Array.from(body.querySelectorAll('p, h1, h2, h3, h4, h5, h6'))
      .filter((el) => !(el.localName === 'h1' && el.textContent?.trim() === title))
      .map(elementText)
      .filter(Boolean);
    const text = blocks.join('\n\n');
    if (!image && !text) continue;
    pages.push({ ...(image ? { image } : {}), ...(img?.getAttribute('alt') ? { alt: img.getAttribute('alt')! } : {}), text });
  }
  if (pages.length === 0) throw new EpubError('no_pages');

  // Cover: EPUB 3 property, EPUB 2 <meta name="cover">, else the first picture
  const coverMeta = byLocalName(opf, 'meta').find((m) => m.getAttribute('name') === 'cover')?.getAttribute('content');
  const coverItem = [...items.values()].find((i) => i.properties.includes('cover-image')) ?? (coverMeta ? items.get(coverMeta) : undefined);
  const cover = (coverItem && imageBlob(coverItem.path, coverItem.type)) ?? pages.find((p) => p.image)?.image;

  return { title: title || pages[0].text.split('\n')[0] || '📖', ...(language ? { language } : {}), ...(cover ? { cover } : {}), pages };
}
