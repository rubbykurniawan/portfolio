import { test, expect } from '@playwright/test';

test('tidak ada tautan placeholder', async ({ page }) => {
  await page.goto('/');
  const hrefs = await page.$$eval('a', links => links.map(a => a.getAttribute('href')));
  expect(hrefs).not.toContain('#');
  expect(hrefs.filter(h => h === '')).toEqual([]);
});

test('semua URL GitHub menunjuk profil yang sama', async ({ page }) => {
  await page.goto('/');
  const urls = await page.$$eval('a[href*="github.com"]', links =>
    [...new Set(links.map(a => (a as HTMLAnchorElement).href.replace(/\/$/, '')))],
  );
  expect(urls).toEqual(['https://github.com/rubbykurniawan']);
});

test('semua gambar punya dimensi intrinsik', async ({ page }) => {
  await page.goto('/');
  const missing = await page.$$eval('img', imgs =>
    imgs.filter(i => !i.getAttribute('width') || !i.getAttribute('height')).map(i => i.src),
  );
  expect(missing).toEqual([]);
});
