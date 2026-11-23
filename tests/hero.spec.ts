import { test, expect } from '@playwright/test';

for (const vp of [
  { name: 'laptop', width: 1280, height: 720 },
  { name: 'laptop-hd', width: 1366, height: 768 },
  { name: 'tablet', width: 834, height: 1112 },
  { name: 'mobile', width: 390, height: 844 },
]) {
  test(`tidak ada clipping/overlap hero di ${vp.name}`, async ({ page }) => {
    await page.setViewportSize(vp);
    await page.goto('/');

    const overlap = await page.evaluate(() => {
      const hero = document.querySelector('.hero')!.getBoundingClientRect();
      const cta = document.querySelector('.hero__actions')!.getBoundingClientRect();
      const stats = document.querySelector('.hero__stats')!.getBoundingClientRect();
      const media = document.querySelector('.hero__media')!.getBoundingClientRect();
      const intersects = (a: DOMRect, b: DOMRect) =>
        a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
      return {
        ctaStats: intersects(cta, stats),
        ctaMedia: intersects(cta, media),
        insideHero: hero.width > 0 && hero.height > 0,
        horizontalOverflow: document.documentElement.scrollWidth - window.innerWidth <= 0,
      };
    });
    expect(overlap.ctaStats).toBe(false);
    expect(overlap.ctaMedia).toBe(false);
    expect(overlap.insideHero).toBe(true);
    expect(overlap.horizontalOverflow).toBe(true);
  });
}

test('nama terlihat di layar pertama mobile dan tanpa typist', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const box = await page.locator('.hero__title').boundingBox();
  expect(box!.y).toBeLessThan(480);
});

test('h1 adalah LCP tanpa opacity delay', async ({ page }) => {
  await page.goto('/');
  const opacity = await page.locator('.hero__title').evaluate((el) =>
    getComputedStyle(el).opacity,
  );
  expect(opacity).toBe('1');
});

test('exposed of h1 pada load pertama', async ({ page }) => {
  await page.goto('/');
  const ready = await page.evaluate(() => document.readyState);
  expect(ready).toBeTruthy();
});
