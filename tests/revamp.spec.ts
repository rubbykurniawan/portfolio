import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import sharp from 'sharp';

test('hero positions the portfolio as a backend engineer with verified core stack', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Backend engineer');
  await expect(page.locator('.hero__lead')).toContainText('PNM');
  await expect(page.locator('.hero')).toContainText(/Go|Golang/);
  await expect(page.locator('.hero')).toContainText('Ruby on Rails');
  await expect(page.locator('.hero')).toContainText('PostgreSQL');
  await expect(page.locator('.hero')).toContainText(/6\+ years/i);
  await expect(page.locator('.hero')).not.toContainText(/Senior|20\+|10\+|5\+ years/i);
});

test('published copy removes claims absent from the latest CV', async ({ page }) => {
  await page.goto('/');
  const copy = await page.locator('main').innerText();
  expect(copy).not.toMatch(/Hajj|Umrah|Brand Promotor|API Gateway|20%|30%|zero delays/i);
  expect(copy).not.toContain('Instagram');
  await expect(page.locator('.hero a[download]')).toHaveAttribute('href', '/cv.pdf');
});

test('experience uses latest CV titles, employer, and dates', async ({ page }) => {
  await page.goto('/');
  const experience = page.locator('#experience');
  const current = experience.locator('.timeline__item').first();
  const former = experience.locator('.timeline__item').filter({ hasText: 'PT Asia Hakarya Abadi Indonesia' });
  await expect(current).toContainText('Backend Developer (Golang)');
  await expect(current).toContainText('PT Permodalan Nasional Madani (PNM)');
  await expect(current).toContainText('Dec 2026 — Present');
  await expect(current).toContainText('gRPC and Protocol Buffers');
  await expect(former.locator('time').last()).toHaveAttribute('datetime', '2026-11-30');
  await expect(former).toContainText('Aug 2020 — 30 Nov 2026');
  await expect(former).toContainText('Midtrans');
  await expect(page.locator('#experience')).toContainText('PT Kode Karya Abadi');
  await expect(page.locator('#experience')).not.toContainText('Senior Backend Engineer');
});

test('project-based experience is clearly separated from employment', async ({ page }) => {
  await page.goto('/');
  const projectWork = page.locator('#project-based-experience');
  await expect(projectWork).toContainText('DrevoTech');
  await expect(projectWork).toContainText('Web Developer');
  await expect(projectWork).toContainText(/Nov 2022 — Apr 2023/);
  const details = projectWork.locator('.timeline__expand');
  await expect(details).toHaveAccessibleName('Show role details');
  await expect(details).toHaveAttribute('aria-expanded', 'false');
  await details.press('Enter');
  await expect(details).toHaveAttribute('aria-expanded', 'true');
  await expect(details).toHaveAccessibleName('Hide role details');
  await expect(projectWork).toContainText('travel platform');
  await expect(projectWork).toContainText('Xendit');
});

test('education shows the degree and university listed in the CV', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#education')).toContainText('B.Eng. in Informatics Engineering');
  await expect(page.locator('#education')).toContainText('Universitas Langlangbuana');
});

test('project details use CV-backed cases and omit unapproved screenshots', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-project-trigger]')).toHaveCount(4);
  await expect(page.locator('#projects')).toContainText('Automatic Route Assignment (ARA)');
  await expect(page.locator('#projects')).toContainText('Pricing & Margin Management');
  await expect(page.locator('#projects')).toContainText('Transaction Analytics');
  await expect(page.locator('#projects img')).toHaveCount(0);
  await page.locator('[data-project-trigger]').first().click();
  await expect(page.locator('#project-dialog')).toBeVisible();
  await expect(page.locator('#project-dialog')).toContainText('15 transaction types');
});

test('purchase invoice details stay unpublished until explicit release permission', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#projects')).not.toContainText(/Purchase Invoice|Voucher Management/i);
});

test('route assignment detail explains geofencing and capacity constraints', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-project-trigger="routes"]').click();
  const dialog = page.locator('#project-dialog');
  await expect(dialog).toContainText('geofences');
  await expect(dialog).toContainText('vehicle capacity');
  await expect(dialog).toContainText('automates delivery scheduling');
});

test('reporting detail describes SQL aggregation and business calculation rules', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-project-trigger="reporting"]').click();
  const dialog = page.locator('#project-dialog');
  await expect(dialog).toContainText('SQL aggregation queries');
  await expect(dialog).toContainText('business calculation rules');
  await expect(dialog).toContainText('reporting requirements');
});

test('every project detail presents the problem, contribution, approach, and outcome', async ({ page }) => {
  await page.goto('/');
  const triggers = page.locator('[data-project-trigger]');
  for (let index = 0; index < await triggers.count(); index += 1) {
    await triggers.nth(index).click();
    const dialog = page.locator('#project-dialog');
    for (const heading of ['Problem', 'My contribution', 'Approach', 'Outcome']) {
      await expect(dialog.getByRole('heading', { name: heading, exact: true })).toBeVisible();
    }
    await expect(dialog).not.toContainText(/the (latest )?CV|not specified/i);
    await page.keyboard.press('Escape');
  }
});

test('theme selector provides System, Light, and Dark and persists an explicit choice', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  const cycle = page.locator('[data-theme-cycle]');
  await expect(cycle).toHaveAccessibleName('Theme: System. Switch to Light.');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'system');
  const darkSystemBg = await page.locator('body').evaluate((el) => getComputedStyle(el).backgroundColor);
  await page.emulateMedia({ colorScheme: 'light' });
  await expect.poll(() => page.locator('body').evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(darkSystemBg);
  await cycle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(cycle).toHaveAccessibleName('Theme: Light. Switch to Dark.');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await cycle.click();
  await cycle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'system');
});

test('metadata and structured data use the supplied production URL', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://rubbykurniawan.netlify.app/',
  );
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Backend Engineer/i);
  const jsonLd = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() ?? '{}');
  expect(jsonLd.url).toBe('https://rubbykurniawan.netlify.app/');
  expect(jsonLd.jobTitle).toBe('Backend Engineer');
  expect(JSON.stringify(jsonLd)).not.toMatch(/instagram|phone|telephone/i);
});

test('social preview image uses verified portfolio identity without unexplained scores', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    'https://rubbykurniawan.netlify.app/assets/img/og-image.png',
  );
  const source = readFileSync('assets/img/og-image.svg', 'utf8');
  expect(source).toContain('Rubby Kurniawan');
  expect(source).toContain('Backend Engineer');
  expect(source).toContain('Ruby on Rails');
  expect(source).not.toMatch(/8\.9|20\+|10\+/);
  const metadata = await sharp('assets/img/og-image.png').metadata();
  expect(metadata.width).toBe(1200);
  expect(metadata.height).toBe(630);
});

test('profile photo uses a rounded rectangular crop on mobile and desktop', async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const photo = page.locator('.hero__portrait');
    await expect(photo).toHaveCSS('border-radius', '12px');
    const box = await photo.boundingBox();
    expect(box).not.toBeNull();
    expect(Math.abs(box!.width - box!.height)).toBeLessThanOrEqual(1);
  }
});

test('robots and sitemap point to the current public URL', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain('https://rubbykurniawan.netlify.app/sitemap.xml');
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBe(true);
  expect(await sitemap.text()).toContain('<loc>https://rubbykurniawan.netlify.app/</loc>');
});

test('page and project dialog produce no browser errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto('/');
  await page.locator('[data-project-trigger]').first().click();
  await page.locator('[data-dialog-close]').click();
  expect(errors).toEqual([]);
});

test('the additional case studies share a row on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const cards = page.locator('.projects-grid--more .project-card');
  await expect(cards).toHaveCount(3);
  const [first, second] = await Promise.all([cards.first().boundingBox(), cards.last().boundingBox()]);
  expect(first!.y).toBe(second!.y);
  expect(first!.x).toBeLessThan(second!.x);
});

for (const width of [360, 768, 1024, 1440, 1920]) {
  test(`page has no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}
