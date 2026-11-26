import { test, expect } from '@playwright/test';
import { expectNoSeriousA11y } from './helpers';

const expectedCount = 5;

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

test('dialog detail memakai layout ringkas dua kolom pada layar lebar', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#projects');
  await page.locator('[data-project-trigger="stock"]').click();
  const metrics = await page.locator('#project-dialog .dialog__content').evaluate((element) => {
    const style = getComputedStyle(element);
    return { columns: style.gridTemplateColumns, width: element.getBoundingClientRect().width };
  });
  expect(metrics.columns.split(' ').length).toBe(2);
  expect(metrics.width).toBeLessThan(800);
});

test('project details contain readable text and no unapproved media', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-project-trigger]').first().click();
  const dialog = page.locator('#project-dialog');
  await expect(dialog).toContainText('Stock Card & Inventory Valuation');
  await expect(dialog.locator('img')).toHaveCount(0);
  await expect(dialog.locator('h3')).toHaveCount(6);
});

test('kartu proyek bebas pelanggaran aksesibilitas', async ({ page }) => {
  await page.goto('/');
  await page.locator('#projects').scrollIntoViewIfNeeded();
  await expectNoSeriousA11y(page);
});

test('all project detail controls are native buttons', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#projects [data-project-trigger]')).toHaveCount(expectedCount);
  await expect(page.locator('#projects [data-project-trigger]').first()).toHaveJSProperty('tagName', 'BUTTON');
});
