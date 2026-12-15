import { test, expect } from '@playwright/test';
import { contrastRatio } from './helpers';

async function readTokens(page) {
  return page.evaluate(() => {
    const probe = document.createElement('span');
    probe.hidden = true;
    document.body.append(probe);
    const get = (n: string) => {
      probe.style.color = `var(${n})`;
      const rgb = getComputedStyle(probe).color.match(/\d+/g)!;
      return '#' + rgb.map((value) => Number(value).toString(16).padStart(2, '0')).join('');
    };
    const tokens = {
      bg: get('--color-bg'),
      surface: get('--color-surface'),
      raised: get('--color-surface-raised'),
      text: get('--color-text'),
      accent: get('--color-accent'),
      onAccent: get('--color-on-accent'),
      secondary: get('--color-text-secondary'),
      muted: get('--color-text-muted'),
      focus: get('--color-focus'),
      controlBorder: get('--color-border-control'),
      accentHover: get('--color-accent-strong'),
      feature: get('--color-feature-end'),
      featureText: get('--color-feature-muted'),
      diagramSurface: get('--color-feature-surface'),
      diagramBorder: get('--color-feature-border'),
    };
    probe.remove();
    return tokens;
  });
}

for (const mode of ['light', 'dark'] as const) {
  test(`token kontras memenuhi AA di ${mode}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: mode === 'light' ? 'dark' : 'light' });
    await page.goto('/');
    const cycle = page.locator('[data-theme-cycle]');
    await cycle.click();
    if (mode === 'dark') await cycle.click();
    const t = await readTokens(page);
    for (const surface of [t.bg, t.surface, t.raised]) {
      expect(contrastRatio(t.accent, surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(t.text, surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(t.muted, surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(t.secondary, surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(t.focus, surface)).toBeGreaterThanOrEqual(3);
    }
    expect(contrastRatio(t.controlBorder, t.surface)).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(t.onAccent, t.accent)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(t.onAccent, t.accentHover)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(t.featureText, t.feature)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(t.diagramBorder, t.diagramSurface)).toBeGreaterThanOrEqual(3);
  });
}

test('System dan pilihan manual menghasilkan palet yang sama untuk mode yang sama', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto('/');
  const themeSnapshot = () => page.evaluate(() => ({
    background: getComputedStyle(document.body).backgroundColor,
    tag: getComputedStyle(document.querySelector('.tag')!).backgroundColor,
    accent: getComputedStyle(document.querySelector('.btn--primary')!).backgroundColor,
    chrome: [...document.querySelectorAll<HTMLMetaElement>('[data-theme-color]')]
      .find((meta) => matchMedia(meta.media).matches)?.content,
  }));
  const systemDark = await themeSnapshot();
  const cycle = page.locator('[data-theme-cycle]');
  await cycle.click();
  await cycle.click();
  await expect.poll(themeSnapshot).toEqual(systemDark);

  await page.emulateMedia({ colorScheme: 'light' });
  await expect.poll(themeSnapshot).toEqual(systemDark);
  await cycle.click();
  await expect.poll(async () => (await themeSnapshot()).background).not.toBe(systemDark.background);
  const systemLight = await themeSnapshot();
  await cycle.click();
  await expect.poll(themeSnapshot).toEqual(systemLight);
});

test('theme mengikuti sistem dan tersimpan setelah reload', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'system');
  const lightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor)).not.toBe(lightBg);

  const cycle = page.locator('[data-theme-cycle]');
  await cycle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(cycle).toHaveAccessibleName('Theme: Light. Switch to Dark.');

  await cycle.click();
  await cycle.click();
  await expect(cycle).toHaveAccessibleName('Theme: System. Switch to Light.');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'system');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('rk-theme'))).toBeNull();
});

test('tipografi memakai Inter', async ({ page }) => {
  await page.goto('/');
  const family = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  expect(family).toContain('Inter');
});
