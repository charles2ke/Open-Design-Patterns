import { expect, test } from '@playwright/test';

test('a smell leads to its refactoring and back', async ({ page }) => {
  await page.goto('/#/code-smells');
  await page.getByRole('link', { name: 'Long Method', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Code before' })).toBeVisible();

  await page.getByRole('link', { name: 'Extract Method', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Extract Method');
  await expect(page.getByRole('link', { name: 'Long Method', exact: true })).toBeVisible();
});

test('site search reaches the other catalogues and forgives typos', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('status')).toHaveText('Showing 23 of 23 patterns');
  await page.keyboard.press('/');
  await page.keyboard.type('circut breaker');
  await page.getByRole('link', { name: 'Circuit Breaker', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Circuit Breaker');
});

test('an architecture example runs in the playground', async ({ page }) => {
  await page.goto('/#/architecture/circuit-breaker');
  await page.getByRole('button', { name: /edit and run/i }).click();
  await page.getByRole('button', { name: 'Run', exact: true }).click();
  await expect(page.getByRole('log', { name: 'Program output' })).toHaveText(
    '0 service failed\n0 service failed\n0 circuit is open, not calling\n1500 ok',
  );
});
