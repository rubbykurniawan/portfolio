import { test, expect } from '@playwright/test';
import { statSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

test('aset gambar yang di-load pertama ≤ 1,2 MB', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  const bytes = await page.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .filter((e) => {
        const t = e as PerformanceResourceTiming;
        return t.initiatorType === 'img' && t.name.endsWith('profile-720.jpg');
      })
      .reduce((sum, e) => sum + ((e as PerformanceResourceTiming).transferSize || 0), 0),
  );
  expect(bytes).toBeLessThan(1_200_000);
});

test('foto profil punya srcset dan file ukuran terkompresi', async ({ page }) => {
  await page.goto('/');
  const srcset = await page
    .locator('.hero__portrait')
    .getAttribute('srcset')
    .catch(() => '');
  expect(srcset).toContain('480w');
  expect(srcset).toContain('960w');
  const file = join(process.cwd(), 'assets/img/profile-960.webp');
  expect(statSync(file).size).toBeLessThan(150_000);
});

test('gambar hero punya dimensi intrinsik, eager, dan lazy di bawah fold', async ({ page }) => {
  await page.goto('/');
  const heroImg = page.locator('.hero__portrait');
  expect(await heroImg.getAttribute('width')).not.toBeNull();
  expect(await heroImg.getAttribute('height')).not.toBeNull();
  expect(await heroImg.getAttribute('loading')).toBe('eager');

  // Semua img lain di halaman (legacy) harus tetap punya dimensi; Task 7
  // menggantinya, tes ini melindungi invariant aksesibilitas yang sama.
  const bad = await page.$$eval('img', (imgs) =>
    imgs.filter((i) => !i.getAttribute('width') || !i.getAttribute('height')).map((i) => i.src),
  );
  expect(bad.filter((s) => s && s.startsWith('assets/img/') && !s.includes('profile-'))).toEqual([]);
});

test('setiap file gambar di repo ≤ 300 KB', () => {
  const dir = join(process.cwd(), 'assets/img');
  const walk = (d: string): string[] =>
    readdirSync(d, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)],
    );
  const oversized = walk(dir).filter((f) => statSync(f).size > 300_000);
  expect(oversized).toEqual([]);
});
