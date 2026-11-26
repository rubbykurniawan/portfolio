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
