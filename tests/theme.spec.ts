import { test, expect } from '@playwright/test';
import { contrastRatio } from './helpers';

async function readTokens(page) {
  return page.evaluate(() => {
    const s = getComputedStyle(document.documentElement);
    const get = (n: string) => s.getPropertyValue(n).trim();
    return {
      bg: get('--color-bg'),
      text: get('--color-text'),
      accent: get('--color-accent'),
      onAccent: get('--color-on-accent'),
      muted: get('--color-muted'),
    };
  });
}

test('token kontras memenuhi AA di dark', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('rk-theme', 'dark'));
  await page.goto('/');
  const t = await readTokens(page);
  expect(contrastRatio(t.accent, t.bg)).toBeGreaterThanOrEqual(4.5);
  expect(contrastRatio(t.text, t.bg)).toBeGreaterThanOrEqual(4.5);
  expect(contrastRatio(t.muted, t.bg)).toBeGreaterThanOrEqual(4.5);
  expect(contrastRatio(t.onAccent, t.accent)).toBeGreaterThanOrEqual(4.5);
});

test('token kontras memenuhi AA di light', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('rk-theme', 'light'));
  await page.goto('/');
  const t = await readTokens(page);
  expect(contrastRatio(t.accent, t.bg)).toBeGreaterThanOrEqual(4.5);
  expect(contrastRatio(t.text, t.bg)).toBeGreaterThanOrEqual(4.5);
  expect(contrastRatio(t.onAccent, t.accent)).toBeGreaterThanOrEqual(4.5);
});

test('theme mengikuti sistem dan tersimpan setelah reload', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'system');
  const lightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor)).not.toBe(lightBg);

  const light = page.getByRole('button', { name: 'Light theme' });
  const system = page.getByRole('button', { name: 'System theme' });
  await light.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(light).toHaveAttribute('aria-pressed', 'true');

  await system.click();
  await expect(system).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'system');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('rk-theme'))).toBeNull();
});

test('tipografi memakai Plus Jakarta Sans', async ({ page }) => {
  await page.goto('/');
  const family = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  expect(family).toContain('Plus Jakarta Sans');
});
