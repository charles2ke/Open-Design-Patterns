import { expect, test, type Page } from '@playwright/test';

async function openPlayground(page: Page, slug: string, language: string) {
  await page.goto(`/#/patterns/${slug}`);
  await page.getByRole('tab', { name: language }).click();
  await page.getByRole('button', { name: 'Edit and run in your browser' }).click();
  return {
    editor: page.getByRole('textbox', { name: `Edit the ${language} example` }),
    output: page.getByRole('log', { name: 'Program output' }),
    status: page.locator('.playground__status'),
    run: page.getByRole('button', { name: 'Run', exact: true }),
  };
}

test('TypeScript examples can be run, edited and reset', async ({ page }) => {
  const { editor, output, status, run } = await openPlayground(page, 'strategy', 'TypeScript');

  await run.click();
  await expect(output).toHaveText('54000\n42000');
  await expect(status).toHaveText('Finished.');

  await editor.fill('const answer: number = 6 * 7;\nconsole.log({ answer });');
  await run.click();
  await expect(output).toHaveText('{ answer: 42 }');

  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(editor).toHaveValue(/PricingStrategy/);
  await expect(output).toHaveText('');
});

test('an infinite loop is stopped without freezing the page', async ({ page }) => {
  const { editor, status, run } = await openPlayground(page, 'strategy', 'TypeScript');

  await editor.fill('while (true) {}');
  await run.click();
  await expect(status).toHaveText('Running…');
  await page.getByRole('button', { name: 'Stop' }).click();
  await expect(status).toHaveText('Stopped.');

  await run.click();
  await expect(status).toContainText('did not finish within', { timeout: 15_000 });
});

test('playground code cannot reach the site or the network', async ({ page }) => {
  const { editor, output, run } = await openPlayground(page, 'strategy', 'TypeScript');
  await page.evaluate(() => localStorage.setItem('secret', 'private'));

  await editor.fill(`
const attempt = async (name: string, action: () => unknown) => {
  try { await action(); console.log(name + ": allowed"); } catch { console.log(name + ": blocked"); }
};
await attempt("storage", () => (globalThis as any).localStorage.getItem("secret"));
await attempt("dom", () => (globalThis as any).document.title);
await attempt("database", () => new Promise((resolve, reject) => {
  const open = indexedDB.open("x");
  open.onsuccess = resolve;
  open.onerror = reject;
}));
await attempt("network", () => fetch("${new URL(page.url()).origin}/"));
`);
  await run.click();
  await expect(output).toHaveText(
    'storage: blocked\ndom: blocked\ndatabase: blocked\nnetwork: blocked',
  );
});

test('Python examples run in the browser and report errors', async ({ page }) => {
  test.setTimeout(90_000);
  const { editor, output, status, run } = await openPlayground(page, 'strategy', 'Python');

  await run.click();
  await expect(status).toHaveText('Finished.', { timeout: 60_000 });
  await expect(output).toContainText('54000');

  await editor.fill('def fail():\n    raise ValueError("boom")\nfail()');
  await run.click();
  await expect(status).toHaveText('Stopped by an error.', { timeout: 60_000 });
  await expect(output).toHaveText(
    'Traceback (most recent call last):\n  File "<exec>", line 3, in <module>\n  File "<exec>", line 2, in fail\nValueError: boom',
  );
});
