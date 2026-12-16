import { test, expect } from '@playwright/test';

test('skip link muncul saat fokus', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: /skip to content/i });
  await expect(skip).toBeVisible();
});

test('drawer mobile bisa dibuka, ditutup dengan Esc, dan fokus kembali', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const toggle = page.locator('.nav-toggle');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toHaveAccessibleName(/open menu/i);

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(toggle).toHaveAccessibleName(/close menu/i);
  await expect(page.locator('html')).toHaveCSS('overflow', 'hidden');

  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toBeFocused();
  await expect(page.locator('html')).not.toHaveCSS('overflow', 'hidden');
});

test('drawer mobile bisa ditutup lewat scrim', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const toggle = page.locator('.nav-toggle');
  await toggle.click();

  // Scrim harus menutupi seluruh viewport, bukan hanya strip header.
  const scrim = page.locator('.nav-scrim');
  const box = await scrim.boundingBox();
  expect(box?.height).toBeGreaterThanOrEqual(800);

  await scrim.click({ position: { x: 10, y: 400 } });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('scroll spy menandai section aktif', async ({ page }) => {
  await page.goto('/');
  await page.locator('#projects').scrollIntoViewIfNeeded();
  await expect(page.locator('.nav__link[href="#projects"]')).toHaveAttribute(
    'aria-current',
    'location',
  );
});

test('semua tautan nav punya target', async ({ page }) => {
  await page.goto('/');
  const broken = await page.$$eval('.nav__link', (links) =>
    links
      .map((a) => a.getAttribute('href') ?? '')
      .filter((h) => h.startsWith('#') && !document.querySelector(h)),
  );
  expect(broken).toEqual([]);
});

test('Contact tidak tetap aktif setelah kembali ke Technical Skills', async ({ page }) => {
  await page.goto('/#contact');
  const contact = page.locator('.nav__link[href="#contact"]');
  await expect(contact).toHaveAttribute('aria-current', 'location');
  await page.locator('#skills').scrollIntoViewIfNeeded();
  await expect(page.locator('.nav__link[href="#skills"]')).toHaveAttribute('aria-current', 'location');
});

test('Experience anchor clears the sticky header at each navigation breakpoint', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [360, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    await page.goto('/#experience');
    const heading = page.getByRole('heading', { name: 'Professional experience' });
    const header = page.locator('.site-header');
    await expect.poll(async () => {
      const [target, bar] = await Promise.all([heading.boundingBox(), header.boundingBox()]);
      return target!.y - (bar!.y + bar!.height);
    }).toBeGreaterThanOrEqual(0);
    await expect(page.locator('.nav__link[href="#experience"]')).toHaveAttribute('aria-current', 'location');
  }
});
