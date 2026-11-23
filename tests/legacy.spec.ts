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
  const hero = await page.locator('.hero').evaluate((el) => {
    const s = getComputedStyle(el);
    return {
      display: s.display,
      minHeightPx: parseFloat(s.minHeight) || 0,
      viewport: window.innerHeight,
    };
  });
  expect(hero.display).toBe('grid');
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

test('ikon tombol theme berubah saat mode diganti', async ({ page }) => {
  await page.goto('/');
  const sun = await page.locator('[data-theme-toggle] svg').getAttribute('data-icon');
  await page.locator('[data-theme-toggle]').click();
  const moon = await page.locator('[data-theme-toggle] svg').getAttribute('data-icon');
  expect(sun).toBe('sun');
  expect(moon).toBe('moon');
  await page.reload();
  expect(await page.locator('[data-theme-toggle] svg').getAttribute('data-icon')).toBe('moon');
});

test('tema gelap benar-benar mengubah warna latar halaman', async ({ page }) => {
  await page.goto('/');
  const lightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.locator('[data-theme-toggle]').click();
  await page.waitForTimeout(200);
  const darkBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(lightBg).not.toBe(darkBg);
});
