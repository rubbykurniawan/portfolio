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
  await expect(page).toHaveURL(/#inventory-transaction-engine$/);
  await page.keyboard.press('Escape');
  await expect(page.locator('#project-dialog')).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await expect(page).not.toHaveURL(/#inventory-transaction-engine$/);
});

test('a shared Inventory URL opens the case study and closes back to Projects', async ({ page }) => {
  await page.goto('/#inventory-transaction-engine');
  const dialog = page.getByRole('dialog', { name: 'Inventory Transaction Engine' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText(/\[PLACEHOLDER/i)).toHaveCount(0);
  await expect(dialog.getByRole('button', { name: 'Copy case study link' })).toBeVisible();
  await dialog.getByRole('button', { name: 'Close project details' }).click();
  await expect(dialog).not.toBeVisible();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.locator('#inventory-transaction-engine')).toBeFocused();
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
  await expect(dialog).toContainText('Inventory Transaction Engine');
  await expect(dialog.locator('img')).toHaveCount(0);
  await expect(dialog.locator('h3')).toHaveCount(4);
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
