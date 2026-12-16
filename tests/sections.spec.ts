import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('experience memuat perusahaan, periode, dan hasil', async ({ page }) => {
  await page.goto('/');
  const first = page.locator('.timeline__item').first();
  await expect(first.locator('.timeline__company')).toContainText(/Permodalan Nasional Madani/i);
  await expect(first.locator('.timeline__meta')).toHaveText('Dec 2026 — Present');
  expect(await first.locator('.timeline__list li').count()).toBeGreaterThanOrEqual(3);
});

test('experience memakai timeline empat entri', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#experience .timeline__item')).toHaveCount(4);
});

test('teknologi dikelompokkan tanpa persentase', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.stack-group')).toHaveCount(4);
  await expect(page.locator('.stack-item').first()).toBeVisible();
  await expect(page.getByText(/^\d+%$/)).toHaveCount(0);
});

test('contact has no embedded form and provides a direct email link', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#feedback')).toHaveCount(0);
  await expect(page.locator('iframe')).toHaveCount(0);
  await expect(page.locator('#contact').getByRole('link', { name: /email me/i })).toBeVisible();
  await expect(page.locator('#contact').getByRole('link', { name: /email me/i })).toHaveAttribute('href', 'mailto:rubbyk21@gmail.com');
});

test('CV links download the supplied PDF on desktop and mobile', async ({ page, request }) => {
  const response = await request.get('/cv.pdf');
  expect(response.ok()).toBe(true);
  const pdf = await response.body();
  expect(pdf.subarray(0, 5).toString('ascii')).toBe('%PDF-');

  await page.goto('/');
  const cvSummary = page.locator('.site-header').getByRole('button', { name: 'CV summary' });
  await cvSummary.press('Enter');
  await expect(page.locator('#cv-summary')).toBeVisible();
  for (const section of ['#cv-summary', '#home', '#contact']) {
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.locator(section).getByRole('link', { name: 'Download CV' }).click(),
    ]);
    expect((await readFile(await download.path())).equals(pdf)).toBe(true);
    if (section === '#cv-summary') {
      await page.keyboard.press('Escape');
      await expect(cvSummary).toBeFocused();
    }
  }
  await page.setViewportSize({ width: 360, height: 740 });
  await page.getByRole('button', { name: 'Open menu' }).click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Download CV' }).click(),
  ]);
  expect((await readFile(await download.path())).equals(pdf)).toBe(true);
  await page.keyboard.press('Escape');
  for (const width of [360, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    const summaryButton = page.getByRole('button', { name: 'CV summary', exact: true });
    await expect(summaryButton).toHaveCount(1);
    await summaryButton.press('Enter');
    await expect(page.locator('#cv-summary')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(summaryButton).toBeFocused();
  }
});

test('footer memakai tahun berjalan', async ({ page }) => {
  await page.goto('/');
  const year = new Date().getFullYear().toString();
  await expect(page.locator('.site-footer')).toContainText(year);
});

test('semua tautan di sections memiliki URL GitHub konsisten', async ({ page }) => {
  await page.goto('/');
  const urls = await page.$$eval('a[href*="github.com"]', (links) =>
    [...new Set(links.map((a) => (a as HTMLAnchorElement).href.replace(/\/+$/, '')))],
  );
  expect(urls.every((u) => u.startsWith('https://github.com/'))).toBe(true);
});
