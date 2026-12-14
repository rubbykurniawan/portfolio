import { test, expect } from '@playwright/test';

const viewports = [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'tablet', width: 834, height: 1112 },
  { name: 'laptop', width: 1280, height: 720 },
  { name: 'desktop', width: 1440, height: 900 },
];

for (const vp of viewports) {
  test(`hero tidak terpotong di ${vp.name}`, async ({ page }) => {
    await page.setViewportSize(vp);
    await page.goto('/');

    const clipped = await page.evaluate(() => {
      const section = document.getElementById('home')!;
      const inner = section.querySelector('.hero__inner, .home-content-wrapper') as HTMLElement | null;
      if (!inner) return 'missing';
      const s = section.getBoundingClientRect();
      const i = inner.getBoundingClientRect();
      return i.top < s.top - 1 || i.bottom > s.bottom + 1;
    });
    expect(clipped).toBe(false);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test('identitas terlihat di layar pertama mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const heading = await page.locator('#home h1').boundingBox();
  expect(heading!.y).toBeLessThan(480);
  await expect(page.getByRole('link', { name: /get in touch/i })).toBeInViewport();
});

test('CTA proyek terlihat di mobile dan studi kasus Inventory mengikuti hero', async ({ page }) => {
  for (const viewport of [{ width: 320, height: 700 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'Explore projects' })).toBeInViewport({ ratio: 1 });
    const featured = page.locator('#home + #projects .project-card--lead');
    await expect(featured).toContainText('15 transaction types');
    await expect(featured.locator('.inventory-flow__steps')).toContainText('Stock balances');
    await expect(featured.locator('.inventory-flow__steps')).toContainText('COGS');
    if (viewport.width === 320) {
      const steps = featured.locator('.inventory-flow__steps > span:not([aria-hidden])');
      const [first, last] = await Promise.all([steps.first().boundingBox(), steps.last().boundingBox()]);
      expect(last!.y).toBeGreaterThan(first!.y);
    }
  }
});

test('proyek unggulan mulai terlihat di layar laptop dan memakai panel lebih lebar', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole('heading', { name: 'Selected backend projects' })).toBeInViewport({ ratio: 1 });
  const inventory = page.getByRole('button', { name: /Inventory Transaction Engine/ });
  const route = page.locator('[data-project-trigger="routes"]');
  await expect(inventory).toHaveAccessibleName(/15 transaction types/);
  expect((await inventory.boundingBox())!.width).toBeGreaterThan((await route.boundingBox())!.width);
  const intro = await inventory.locator('.project-card__intro').boundingBox();
  const flow = await inventory.locator('.inventory-flow').boundingBox();
  expect(flow!.x).toBeGreaterThanOrEqual(intro!.x + intro!.width);
});

test('section pendukung memakai panel visual yang konsisten', async ({ page }) => {
  await page.goto('/');
  const visualStyles = await page.evaluate(() => {
    const read = (selector: string) => {
      const element = document.querySelector(selector)!;
      const style = getComputedStyle(element);
      return { background: style.backgroundColor, radius: style.borderRadius, border: style.borderTopWidth };
    };
    return {
      skill: read('.stack-group'),
      education: read('#education .education-card'),
      contact: read('.contact-panel'),
      timeline: read('.timeline__item'),
    };
  });
  expect(visualStyles.skill.radius).not.toBe('0px');
  expect(visualStyles.education.radius).not.toBe('0px');
  expect(visualStyles.contact.radius).not.toBe('0px');
  expect(visualStyles.timeline.border).not.toBe('0px');
});

test('stack utama disorot di desktop dan setiap grup tersusun di mobile', async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/#skills');
    const cards = await page.locator('.stack-group').evaluateAll((elements) =>
      elements.map((element) => {
        const { x, y, right, bottom } = element.getBoundingClientRect();
        return { x, y, right, bottom };
      }),
    );
    if (width === 390) {
      expect(cards[1].x).toBe(cards[0].x);
      expect(cards[1].y).toBeGreaterThan(cards[0].bottom);
    } else {
      expect(cards[1].y).toBe(cards[0].y);
      expect(cards[1].x).toBeGreaterThan(cards[0].right);
      expect(cards[2].x).toBe(cards[1].x);
      expect(cards[3].x).toBe(cards[1].x);
      expect(cards[3].bottom).toBe(cards[0].bottom);
    }
  }
});
