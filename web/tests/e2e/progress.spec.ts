import { expect, test } from '@playwright/test';

test('bookmarks and learned patterns survive a reload and can be reset', async ({ page }) => {
  await page.goto('/#/patterns/observer');
  await page.getByRole('button', { name: 'Bookmark' }).click();
  await page.getByRole('button', { name: 'Learned' }).click();

  await page.reload();
  await expect(page.getByRole('button', { name: 'Bookmark' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );

  await page.goto('/#/progress');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Observer' }).first()).toBeVisible();

  await page.getByRole('button', { name: 'Reset progress' }).click();
  await page.getByRole('button', { name: 'Yes, delete all progress' }).click();
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Observer' })).toHaveCount(0);
});

test('quiz results are saved', async ({ page }) => {
  await page.goto('/#/quiz');
  await page.clock.install();
  await page.reload();
  await page.clock.runFor(31_000);
  await expect(page.getByRole('heading', { name: 'Game over!' })).toBeVisible();

  await page.goto('/#/progress');
  await expect(page.getByText('Ran out of time')).toBeVisible();
});

test('the structure diagram scrolls inside the page on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/#/patterns/abstract-factory');
  await expect(page.getByRole('img', { name: /Structure diagram/ })).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});
