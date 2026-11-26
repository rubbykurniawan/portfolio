import { test, expect } from '@playwright/test';
import { expectNoSeriousA11y } from './helpers';

test('tidak ada pelanggaran axe serious/critical', async ({ page }) => {
  await page.goto('/');
  await expectNoSeriousA11y(page);
});

test('tidak ada pelanggaran axe serious/critical di mode terang', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('rk-theme', 'light'));
  await page.goto('/');
  await expectNoSeriousA11y(page);
});

test('no serious or critical axe violations in dark mode', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('rk-theme', 'dark'));
  await page.goto('/');
  await expectNoSeriousA11y(page);
});

test('reduced motion mematikan transisi', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const maxMs = await page.$$eval('[data-reveal], .btn, .nav-sheet', (els) =>
    Math.max(
      ...els.map((el) => parseFloat(getComputedStyle(el).transitionDuration || '0s') * 1000),
    ),
  );
  expect(maxMs).toBeLessThanOrEqual(0.1);
});

test('tidak ada fokus ke elemen tak terlihat', async ({ page }) => {
  await page.goto('/');
  const invisible = [];
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return { tag: el.tagName, opacity: s.opacity, w: r.width, h: r.height, display: s.display };
    });
    if (info.opacity === '0' || info.w === 0 || info.h === 0 || info.display === 'none') {
      invisible.push(info);
    }
  }
  expect(invisible).toEqual([]);
});

test('tidak ada resource pihak ketiga', async ({ page }) => {
  const external: string[] = [];
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (u.hostname !== 'localhost' && u.protocol.startsWith('http')) external.push(u.href);
  });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(external).toEqual([]);
});

test('konten tetap terlihat tanpa JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  const hidden = await page.$$eval('[data-reveal]', (els) =>
    els.filter((el) => getComputedStyle(el).opacity === '0').length,
  );
  expect(hidden).toBe(0);
  await context.close();
});
