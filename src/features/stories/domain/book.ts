/**
 * "Histoires": picture books imported by a parent as EPUB files. They live
 * only on the device (IndexedDB), never in the app's code or in backups.
 */

export interface StoryPage {
  /** The page's illustration */
  image?: Blob;
  /** What the picture shows (EPUB alt text) */
  alt?: string;
  /** Page text: "\n" = line break, "\n\n" = new paragraph */
  text: string;
}

export interface ParsedBook {
  title: string;
  language?: string;
  cover?: Blob;
  pages: StoryPage[];
}

export interface StoryBook extends ParsedBook {
  id: string;
  /** Size of the imported file, in bytes */
  size: number;
  addedAt: number;
}

/** Paragraphs of a page, each a list of lines. */
export function pageParagraphs(text: string): string[][] {
  return text
    .split(/\n{2,}/)
    .map((p) => p.split('\n').map((line) => line.trim()).filter(Boolean))
    .filter((lines) => lines.length > 0);
}
