import { test, expect } from './fixtures';
import type { Page } from '@playwright/test';
import { zipSync, strToU8 } from 'fflate';
import { completeTask, enterParentMode, keepOnlyTasks, openParentTab } from './helpers';

/** 1×1 PNG */
const PIXEL = Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64'));

/** A small picture book (placeholder content only: never a real book in the repo). */
function pictureBook(title: string, pages: string[]): Buffer {
  const files: Record<string, Uint8Array> = {
    mimetype: strToU8('application/epub+zip'),
    'META-INF/container.xml': strToU8(
      '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'
    ),
    'OEBPS/content.opf': strToU8(`<?xml version="1.0"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="id">test</dc:identifier><dc:title>${title}</dc:title><dc:language>fr</dc:language></metadata>
  <manifest>
    <item id="img" href="pic.png" media-type="image/png" properties="cover-image"/>
    ${pages.map((_, i) => `<item id="p${i}" href="p${i}.xhtml" media-type="application/xhtml+xml"/>`).join('')}
  </manifest>
  <spine>${pages.map((_, i) => `<itemref idref="p${i}"/>`).join('')}</spine>
</package>`),
    'OEBPS/pic.png': PIXEL,
  };
  pages.forEach((text, i) => {
    files[`OEBPS/p${i}.xhtml`] = strToU8(
      `<?xml version="1.0" encoding="UTF-8"?><html xmlns="http://www.w3.org/1999/xhtml"><head><title>p</title></head><body><figure><img src="pic.png" alt=""/></figure><p>${text}</p></body></html>`
    );
  });
  return Buffer.from(zipSync(files));
}

const addBook = async (page: Page, name: string, buffer: Buffer) => {
  await page.getByTestId('story-file').setInputFiles({ name, mimeType: 'application/epub+zip', buffer });
};

const leaveParentMode = async (page: Page) => {
  await page.getByRole('button', { name: 'Quitter le Mode Parent' }).first().click();
  await expect(page.getByTestId('home-screen')).toBeVisible();
};

test.describe('Histoires', () => {
  test('a parent adds a picture book; children read it from the home screen; the parent removes it', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('home-screen')).toBeVisible();
    await expect(page.getByTestId('stories-button')).toHaveCount(0); // no book yet

    await enterParentMode(page);
    await openParentTab(page, 'Histoires');
    const panel = page.getByTestId('stories-panel');

    // A file that isn't a book is refused
    await addBook(page, 'notes.epub', Buffer.from('not a zip'));
    await expect(panel.getByTestId('story-status')).toHaveAttribute('data-kind', 'error');

    await addBook(page, 'petit-soleil.epub', pictureBook('Le petit soleil', ['Il était une fois un petit soleil.', 'Bonne nuit, petit soleil !']));
    await expect(panel.getByTestId('story-status')).toContainText('Le petit soleil');
    await expect(panel.getByTestId('story-row')).toHaveCount(1);
    await expect(panel.getByTestId('story-row')).toContainText('2 pages');
    await leaveParentMode(page);

    // One book: it opens straight away
    await page.getByTestId('stories-button').click();
    const reader = page.getByTestId('story-reader');
    await expect(reader).toHaveAttribute('data-page', '1');
    await expect(page.getByTestId('story-text')).toContainText('Il était une fois un petit soleil.');
    await expect(page.getByTestId('story-image')).toBeVisible();
    await page.getByTestId('story-next').click();
    await expect(reader).toHaveAttribute('data-page', '2');
    await page.keyboard.press('ArrowLeft');
    await expect(reader).toHaveAttribute('data-page', '1');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect(page.getByTestId('story-end')).toBeVisible();
    await page.getByTestId('story-again').click();
    await expect(reader).toHaveAttribute('data-page', '1');
    await page.getByTestId('story-close').click();
    await expect(page.getByTestId('story-corner')).toHaveCount(0);

    // Two books: a shelf first
    await enterParentMode(page);
    await openParentTab(page, 'Histoires');
    await addBook(page, 'lune.epub', pictureBook('La lune', ['La lune se lève.']));
    await expect(panel.getByTestId('story-row')).toHaveCount(2);
    await leaveParentMode(page);
    await page.getByTestId('stories-button').click();
    await expect(page.getByTestId('story-book')).toHaveCount(2);
    await page.getByTestId('story-book').filter({ hasText: 'La lune' }).click();
    await expect(page.getByTestId('story-text')).toContainText('La lune se lève.');
    await page.getByTestId('story-close').click(); // back to the shelf
    await expect(page.getByTestId('story-book')).toHaveCount(2);
    await page.getByTestId('story-close').click();

    // Deleting every book removes the button
    await enterParentMode(page);
    await openParentTab(page, 'Histoires');
    for (let i = 0; i < 2; i++) {
      const del = panel.getByTestId('story-delete').first();
      await del.click();
      await del.click();
    }
    await expect(panel.getByTestId('story-row')).toHaveCount(0);
    await leaveParentMode(page);
    await expect(page.getByTestId('stories-button')).toHaveCount(0);
  });

  test('once bedtime is done, the board offers a story', async ({ page }) => {
    await page.goto('/');
    await enterParentMode(page);
    await openParentTab(page, 'Histoires');
    await addBook(page, 'petit-soleil.epub', pictureBook('Le petit soleil', ['Il était une fois un petit soleil.']));
    await expect(page.getByTestId('story-row')).toHaveCount(1);
    await leaveParentMode(page);

    await keepOnlyTasks(page, ['lights_off']);
    await page.getByTestId('child-card-leo').click();
    await completeTask(page, 'Éteindre la lumière', { dismiss: false });
    await page.goto('/');
    await page.getByTestId('child-card-leo').click();
    await page.getByTestId('evening-invite-story').click();
    await expect(page.getByTestId('story-reader')).toBeVisible();
    await page.getByTestId('story-close').click();
    // Chosen: not offered again tonight
    await expect(page.getByTestId('evening-invite')).toHaveCount(0);
  });
});
