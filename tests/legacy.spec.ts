import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const html = readFileSync('index.html', 'utf8');

test('halaman tidak memuat CSS/JS legacy atau CDN pihak ketiga', () => {
  expect(html).not.toMatch(/style\.css/);
  expect(html).not.toMatch(/scripts\.js/);
  expect(html).not.toMatch(/cdnjs\.cloudflare\.com/);
  expect(html).not.toMatch(/fonts\.googleapis\.com/);
  expect(html).not.toMatch(/data-aos/);
  expect(html).not.toMatch(/<i class="fa/);
});

test('file legacy sudah dihapus dari repo', () => {
  expect(() => readFileSync('style.css', 'utf8')).toThrow();
  expect(() => readFileSync('scripts.js', 'utf8')).toThrow();
});

test('hero memakai layout grid baru, bukan aturan legacy #home', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.hero__inner')).toHaveCSS('display', 'grid');
  const hero = await page.locator('.hero').evaluate((el) => {
    const s = getComputedStyle(el);
    return {
      minHeightPx: parseFloat(s.minHeight) || 0,
      viewport: window.innerHeight,
    };
  });
  expect(hero.minHeightPx).toBeLessThan(hero.viewport);
});

test('section tidak lagi dipaksa min-height 100vh', async ({ page }) => {
  await page.goto('/');
  const tall = await page.$$eval('section', (sections) =>
    sections
      .filter((s) => parseFloat(getComputedStyle(s).minHeight) > 200)
      .map((s) => s.id),
  );
  expect(tall).toEqual([]);
});

test('kartu proyek memakai gaya token baru', async ({ page }) => {
  await page.goto('/');
  const card = await page.locator('.project-card').first().evaluate((el) => {
    const s = getComputedStyle(el);
    return {
      border: s.border,
      borderRadius: s.borderRadius,
      borderRadiusVal: s.borderRadius.replace('px', ''),
    };
  });
  // Card sekarang pakai full border + border-radius
  expect(card.border).toContain('1px');
  expect(parseFloat(card.borderRadiusVal)).toBeGreaterThan(0);
});

test('theme selector persists an explicit mode', async ({ page }) => {
  await page.goto('/');
  const cycle = page.locator('[data-theme-cycle]');
  await expect(cycle).toHaveAccessibleName('Theme: System. Switch to Light.');
  await cycle.click();
  await cycle.click();
  await page.reload();
  await expect(cycle).toHaveAccessibleName('Theme: Dark. Switch to System.');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('dark theme changes the page background', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const lightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const cycle = page.locator('[data-theme-cycle]');
  await cycle.click();
  await cycle.click();
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor)).not.toBe(lightBg);
});
