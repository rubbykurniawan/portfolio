import { test, expect } from '@playwright/test';

test('experience memuat perusahaan, periode, dan hasil', async ({ page }) => {
  await page.goto('/');
  const first = page.locator('.timeline__item').first();
  await expect(first.locator('.timeline__company')).toContainText(/Jakarta|NDA/i);
  await expect(first.locator('.timeline__meta')).toContainText(/\d{4}/);
  expect(await first.locator('.timeline__list li').count()).toBeGreaterThanOrEqual(3);
});

test('experience memakai timeline dua entri', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#experience .timeline__item')).toHaveCount(2);
});

test('teknologi dikelompokkan tanpa persentase', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.stack-group')).toHaveCount(4);
  await expect(page.locator('.stack-item').first()).toBeVisible();
  await expect(page.getByText(/^\d+%$/)).toHaveCount(0);
});

test('feedback form pihak ketiga dihapus dan kontak satu tujuan', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#feedback')).toHaveCount(0);
  await expect(page.locator('iframe')).toHaveCount(0);
  await expect(page.locator('#contact').getByRole('link', { name: /email saya/i })).toBeVisible();
  await expect(page.locator('#contact').getByRole('link', { name: /^Email saya/i })).toHaveAttribute(
    'href',
    'mailto:rubbyk21@gmail.com?subject=Peran%20Senior%20Backend',
  );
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
