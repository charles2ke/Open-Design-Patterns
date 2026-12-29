import { expect, test } from '@playwright/test';

test('the pattern map works with the keyboard alone', async ({ page }) => {
  await page.goto('/#/pattern-map');
  const map = page.getByRole('group', { name: 'Map of related patterns' });
  await map.getByRole('link', { name: 'Singleton' }).focus();
  await page.keyboard.press('Tab');

  await expect(map.getByRole('link', { name: 'Factory Method' })).toBeFocused();
  await expect(map.locator('a.pattern-map__item--active')).toHaveCount(4);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Factory Method');
});

test('flashcard answers are remembered', async ({ page }) => {
  await page.goto('/#/flashcards');
  await page.getByRole('button', { name: 'Show answer' }).click();
  await page.getByRole('button', { name: 'I knew it' }).click();
  await page.reload();
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('22 of 23 cards to review');
});

test('the cheat sheet prints without the site navigation', async ({ page }) => {
  await page.goto('/#/cheat-sheet');
  await expect(page.getByRole('table')).toHaveCount(4);
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('navigation', { name: 'Site navigation' })).toBeHidden();
  await expect(page.getByRole('button', { name: 'Print or save as PDF' })).toBeHidden();
});
