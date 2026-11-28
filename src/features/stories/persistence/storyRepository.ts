import { db } from '../../../persistence/db';
import type { StoryBook } from '../domain/book';
import { parseEpub } from '../domain/epub';

const newId = () => `book_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

/** Picture books: stored on this device only (IndexedDB), never in backups. */
export const storyRepository = {
  /** Reads an EPUB file and keeps it. Throws `EpubError` when it can't be read. */
  async addBook(file: Blob): Promise<StoryBook> {
    const parsed = await parseEpub(file);
    const book: StoryBook = { ...parsed, id: newId(), size: file.size, addedAt: Date.now() };
    await db.books.put(book);
    return book;
  },

  async deleteBook(id: string): Promise<void> {
    await db.books.delete(id);
  },
};
