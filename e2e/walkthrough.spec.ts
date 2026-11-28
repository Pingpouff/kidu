import { test, expect } from './fixtures';

test.use({ showWalkthrough: true });

test('lets a new parent try a task and finish via the usual PIN gate', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');
  const tour = page.getByTestId('first-run-walkthrough');
  await expect(tour).toBeVisible({ timeout: 5000 });

  const task = tour.getByTestId('walkthrough-task');
  await expect(task).toContainText('à faire');
  await task.click();
  await expect(task).toContainText('en cours');
  await task.click();
  await expect(task).toContainText('terminée');

  const next = tour.getByRole('button', { name: 'Suivant', exact: true });
  for (let i = 0; i < 4; i++) await next.click();
  await tour.getByRole('button', { name: 'Ouvrir le Mode Parent' }).click();
  await expect(tour).toHaveCount(0);
  await expect(page.getByRole('button', { name: '1', exact: true })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('button', { name: 'Mode Parent', exact: true })).toBeVisible();
  await expect(tour).toHaveCount(0);
});

test('offers an unfinished tour again and lets a parent replay it after skipping', async ({ page }) => {
  await page.goto('/');
  const tour = page.getByTestId('first-run-walkthrough');
  await expect(tour).toBeVisible();
  await page.reload();
  await expect(tour).toBeVisible();
  await tour.getByRole('button', { name: 'Passer la visite' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Mode Parent', exact: true })).toBeVisible();
  await expect(tour).toHaveCount(0);

  // Existing installations can already have a database without any tour state.
  await page.evaluate(() => localStorage.removeItem('kidu.walkthrough'));
  await page.reload();
  await expect(page.getByRole('button', { name: 'Mode Parent', exact: true })).toBeVisible();
  await expect(tour).toHaveCount(0);

  await page.getByRole('button', { name: 'À propos de Kidu' }).click();
  await page.getByRole('button', { name: 'Voir la visite guidée' }).click();
  await expect(tour).toBeVisible();
  await expect(page.getByTestId('about')).toHaveCount(0);
});
