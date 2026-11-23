import { test, expect } from '@playwright/test';
import { expectNoSeriousA11y } from './helpers';

const expectedCount = 4;

test('setiap kartu proyek membuka dialog studi kasus', async ({ page }) => {
  await page.goto('/');
  const triggers = page.locator('[data-project-trigger]');
  expect(await triggers.count()).toBe(expectedCount);

  await triggers.first().click();
  const dialog = page.locator('#project-dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('.dialog__title')).not.toBeEmpty();
  expect(await dialog.locator('.case-study__section').count()).toBeGreaterThanOrEqual(3);
});

test('dialog bisa ditutup dengan Esc dan mengembalikan fokus', async ({ page }) => {
  await page.goto('/');
  const trigger = page.locator('[data-project-trigger]').first();
  await trigger.click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#project-dialog')).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

test('galeri bisa dioperasikan dengan keyboard dan ganti gambar', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-project-trigger]').first().click();
  const thumbs = page.locator('[data-gallery-thumb]');
  expect(await thumbs.count()).toBeGreaterThan(1);
  const mainImg = page.locator('.dialog__figure img');
  await expect(mainImg).toHaveAttribute('src', /ara-2/);
  await thumbs.first().focus();
  await page.keyboard.press('Enter');
  await expect(mainImg).toHaveAttribute('src', /ara-2/);
  await expect(thumbs.first()).toHaveAttribute('aria-current', 'true');
  await thumbs.nth(1).focus();
  await page.keyboard.press('Enter');
  await expect(mainImg).toHaveAttribute('src', /ara-3/);
  await expect(thumbs.nth(1)).toHaveAttribute('aria-current', 'true');
});

test('kartu proyek bebas pelanggaran aksesibilitas', async ({ page }) => {
  await page.goto('/');
  await page.locator('#projects').scrollIntoViewIfNeeded();
  await expectNoSeriousA11y(page);
});

test('semua link proyek valid (tidak href "#")', async ({ page }) => {
  await page.goto('/');
  const hrefs = await page.$$eval('#projects a', (links) =>
    links.map((a) => a.getAttribute('href') ?? ''),
  );
  expect(hrefs.filter((h) => h === '#')).toEqual([]);
});
