# Revamp UI/UX Portfolio Rubby Kurniawan — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mengubah portfolio dari template yang ramai dan terpotong menjadi situs portofolio senior backend engineer yang tenang, kredibel, aksesibel, dan cepat di semua ukuran layar.

**Architecture:** Tetap static site tanpa framework. HTML semantik dengan shell (`header`/`main`/`footer`) dan BEM-lite. CSS dipecah per tanggung jawab (`tokens`, `base`, `components`, `sections`) dan dimuat berurutan; media query diletakkan di file komponennya, bukan di file responsive terpisah. JS ES modules kecil per fitur, tanpa AOS/Font Awesome CDN. Gambar melewati pipeline `sharp` (AVIF/WebP/JPEG + `srcset`) yang dijalankan sekali di lokal. Verifikasi otomatis dengan Playwright + axe.

**Tech Stack:** HTML5, CSS custom properties, vanilla ES modules, Node 20+, `@playwright/test`, `@axe-core/playwright`, `sharp`, Python `http.server` untuk dev.

**Spec:** `docs/ui-ux-audit.md`

---

## Global Constraints

- **Tanpa framework/build step runtime.** Hasil akhir harus bisa di-host sebagai file statis; `index.html` tetap entry point.
- **Browser:** 2 versi terakhir Chrome, Edge, Firefox, Safari; Safari ≥ 16.4. Tidak ada dukungan IE.
- **WCAG 2.2 AA:** kontras teks ≥ 4,5:1 (≥ 3:1 untuk ≥ 24px bold atau ≥ 18,66px bold), target sentuh ≥ 44×44px, semua fungsi keyboard.
- **Token warna final** (jangan diubah tanpa memperbarui test kontras): dark `--color-bg:#0B0F14`, `--color-surface:#111721`, `--color-border:#232C3B`, `--color-text:#E6EAF2`, `--color-muted:#A3AEC2`, `--color-accent:#8B9BFF`, `--color-on-accent:#0B0F14`; light `--color-bg:#FAFAF9`, `--color-surface:#FFFFFF`, `--color-border:#E4E4E7`, `--color-text:#16181D`, `--color-muted:#565E6B`, `--color-accent:#4338CA`, `--color-on-accent:#FFFFFF`.
- **Breakpoint mobile-first (min-width):** 480, 768, 1024, 1280. Tidak boleh ada `max-width` baru.
- **Container:** `--container: 1120px`; gutter 24px (<768) dan 32px (≥768).
- **Nav height:** `--nav-h: 64px` desktop, `56px` mobile; semua anchor section memakai `scroll-margin-top: calc(var(--nav-h) + 16px)`.
- **Tidak ada `height: 100vh` pada section**, tidak ada `overflow: hidden` pada section hero.
- **Tidak ada `href="#"`** dan tidak ada `onclick` inline di HTML final.
- **Tidak ada resource pihak ketiga** (font, ikon, animasi) di HTML final.
- **Budget:** CSS ≤ 20 KB gzip; JS ≤ 15 KB gzip; font ≤ 2 file/150 KB; gambar first load ≤ 1,2 MB; total halaman ≤ 2,5 MB; LCP ≤ 2,0 dtk (4G); CLS ≤ 0,05; axe serious/critical = 0.
- **Bahasa:** UI dan narasi Bahasa Indonesia; istilah teknis boleh Inggris. Nav: Beranda, Pengalaman, Pendidikan, Teknologi, Proyek, Kontak.
- **Theme:** `data-theme="dark|light"` di `<html>`; default mengikuti `prefers-color-scheme`; pilihan disimpan di `localStorage` key `rk-theme`.
- **Selama migrasi (Task 2–7):** `index.html` memuat `style.css` lebih dulu, lalu `tokens.css`, `base.css`, `components.css`, `sections.css`; `theme.js` juga men-sinkronkan `class="dark"` agar aturan lama tetap bekerja. Task 8 menghapus `style.css`, alias lama, dan sinkronisasi kelas `dark`.
- **Nama perusahaan:** gunakan `Perusahaan produk (NDA) · Jakarta` sampai pemilik situs mengizinkan nama sebenarnya.
- **Tanpa angka hasil yang dibuat-buat.** Jika metrik belum tersedia, tulis dampak kualitatif yang benar.

---

## Review Focus

1. **1280×720 dan 1366×768** — hero tidak boleh terpotong atau tertimpa elemen absolut; ini regresi terbesar saat ini.
2. **390×844** — nama, role, dan minimal satu CTA harus terlihat tanpa scroll; drawer harus bisa ditutup dengan tombol terlihat dan `Esc`.
3. **4G kelas menengah** — first-load image ≤ 1,2 MB dan LCP tidak ditunda loader/opacity buatan.
4. **Keyboard + reduced motion** — tidak ada elemen tak terlihat yang bisa difokus, dialog mengembalikan fokus, dan semua animasi mati saat `prefers-reduced-motion: reduce`.
5. **Kredibilitas** — nol tautan mati/placeholder, URL GitHub konsisten, bahasa konsisten, dan tidak ada klaim palsu seperti skill bar 80% seragam.

---

## Peta Fase

| Fase | Task | Hasil yang bisa dilihat |
|---|---|---|
| 0 | 1 | Guardrail test + skrip lama tidak error |
| 1 | 2–5 | Token, tipografi, shell, nav, hero, gambar |
| 2 | 6–7 | Konten, kontak, studi kasus + dialog |
| 3 | 8 | Motion, a11y, SEO, hapus kode mati, QA final |

---

### Task 1: Guardrail, test harness, dan pengaman skrip lama

**Files:**
- Create: `package.json`
- Create: `playwright.config.ts`
- Create: `.gitignore`
- Create: `tests/helpers.ts`
- Create: `tests/layout.spec.ts`
- Create: `tests/content.spec.ts`
- Modify: `scripts.js` (optional chaining pada elemen yang akan dihapus)
- Modify: `docs/` (tidak ada; screenshot audit sudah ada)

**Interfaces:**
- Consumes: tidak ada.
- Produces:
  - `npm test` → menjalankan Playwright terhadap `http://localhost:8765`.
  - `tests/helpers.ts`: `contrastRatio(hexA: string, hexB: string): number`, `expectNoSeriousA11y(page: Page): Promise<void>`.
  - `scripts.js` tidak boleh melempar error ketika elemen opsional hilang.

- [ ] **Step 1: Buat checkpoint git (hanya file yang disengaja)**

```bash
git add index.html style.css scripts.js docs
git commit -m "chore: checkpoint sebelum revamp UI/UX"
git status --short
```
Expected: commit dibuat; `git status` hanya menyisakan artefak yang akan di-ignore pada Step 3. Jangan lanjut jika ada perubahan yang belum dipahami.

- [ ] **Step 2: Buat `package.json` dan install devDependencies**

```json
{
  "name": "rubby-portfolio",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "python3 -m http.server 8765",
    "test": "playwright test",
    "images": "node scripts/optimize-images.mjs"
  }
}
```

Run: `npm install -D @playwright/test @axe-core/playwright sharp && npx playwright install chromium`
Expected: `node_modules/` terbentuk, versi ditulis otomatis oleh npm.

- [ ] **Step 3: Buat `.gitignore`**

```gitignore
node_modules/
test-results/
playwright-report/
.playwright-cli/
.DS_Store
*.log
```

- [ ] **Step 4: Buat `playwright.config.ts`**

```ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  retries: 0,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:8765', trace: 'on-first-retry' },
  webServer: {
    command: 'python3 -m http.server 8765',
    url: 'http://localhost:8765',
    reuseExistingServer: true,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
```

- [ ] **Step 5: Buat `tests/helpers.ts`**

```ts
import { expect, Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

function luminance(hex: string): number {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const f = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export async function expectNoSeriousA11y(page: Page): Promise<void> {
  const results = await new AxeBuilder({ page }).analyze();
  const blocking = results.violations.filter(v => ['serious', 'critical'].includes(v.impact ?? ''));
  expect(blocking.map(v => `${v.id}: ${v.nodes.length} node`)).toEqual([]);
}
```

- [ ] **Step 6: Tulis test layout yang gagal**

`tests/layout.spec.ts`:

```ts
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
  await expect(page.getByRole('link', { name: /email/i }).first()).toBeInViewport();
});
```

- [ ] **Step 7: Tulis test konten yang gagal**

`tests/content.spec.ts`:

```ts
import { test, expect } from '@playwright/test';

test('tidak ada tautan placeholder', async ({ page }) => {
  await page.goto('/');
  const hrefs = await page.$$eval('a', links => links.map(a => a.getAttribute('href')));
  expect(hrefs).not.toContain('#');
  expect(hrefs.filter(h => h === '')).toEqual([]);
});

test('semua URL GitHub menunjuk profil yang sama', async ({ page }) => {
  await page.goto('/');
  const urls = await page.$$eval('a[href*="github.com"]', links =>
    [...new Set(links.map(a => (a as HTMLAnchorElement).href.replace(/\/$/, '')))],
  );
  expect(urls).toEqual(['https://github.com/rubbykurniawan']);
});

test('semua gambar punya dimensi intrinsik', async ({ page }) => {
  await page.goto('/');
  const missing = await page.$$eval('img', imgs =>
    imgs.filter(i => !i.getAttribute('width') || !i.getAttribute('height')).map(i => i.src),
  );
  expect(missing).toEqual([]);
});
```

- [ ] **Step 8: Jalankan test untuk memastikan gagal**

Run: `npx playwright test tests/layout.spec.ts tests/content.spec.ts`
Expected: FAIL pada hero clipping (1280×720, 834×1112), posisi `h1` mobile, `href="#"`, URL GitHub, dan `width/height` gambar.

- [ ] **Step 9: Amankan `scripts.js` agar elemen opsional tidak melempar error**

Ubah akses langsung menjadi opsional pada blok berikut:

```js
// sebelum
navbarNav.classList.toggle('active');
// sesudah
navbarNav?.classList.toggle('active');
```

Terapkan pola yang sama pada `mobileMenuBtn`, `navbarNav`, `#theme-toggle`, `.navbar` (scroll handler), `.scroll-to-top`, `.scroll-progress-bar`, `#loading-screen`, `#image-popup`, `#popup-image`, dan `#description-text`. Handler yang elemennya tidak ada harus `return` lebih awal, bukan melempar.

- [ ] **Step 10: Verifikasi halaman tetap hidup**

Run: `npx playwright test tests/layout.spec.ts -g "mobile"`
Expected: test identitas tetap FAIL (sesuai harapan), tetapi tidak ada error JavaScript baru. Cek dengan:

```bash
npx playwright test --reporter=list 2>&1 | grep -i "pageerror" || true
```
Expected: tidak ada baris `pageerror`.

- [ ] **Step 11: Commit**

```bash
git add package.json package-lock.json playwright.config.ts .gitignore tests scripts.js
git commit -m "test: tambah guardrail Playwright dan amankan skrip lama"
```

---

### Task 2: Design tokens, tipografi, theme system

**Files:**
- Create: `assets/css/tokens.css`
- Create: `assets/css/base.css`
- Create: `assets/js/theme.js`
- Create: `assets/js/main.js`
- Create: `tests/theme.spec.ts`
- Create: `assets/fonts/` (2 file woff2)
- Modify: `index.html` (head, atribut `<html>`, link CSS, script module)
- Modify: `style.css` (hapus blok `:root`, `html.dark`, `body`, `h1–h3`, `section`, `.container`, `a`, scrollbar)

**Interfaces:**
- Consumes: tidak ada.
- Produces:
  - CSS variables: `--color-bg`, `--color-surface`, `--color-surface-2`, `--color-border`, `--color-text`, `--color-muted`, `--color-accent`, `--color-accent-strong`, `--color-on-accent`, `--color-success`, `--font-sans`, `--font-mono`, `--space-1..12`, `--radius-sm|md|lg|pill`, `--container`, `--gutter`, `--nav-h`, `--shadow-card`, `--dur-fast`, `--dur-base`, `--ease-out`.
  - `assets/js/theme.js`: `export function initTheme(): void`.
  - `<html data-theme="dark">`, localStorage key `rk-theme`.

- [ ] **Step 1: Tulis test theme & kontras yang gagal**

`tests/theme.spec.ts`:

```ts
import { test, expect } from '@playwright/test';
import { contrastRatio } from './helpers';

async function readTokens(page) {
  return page.evaluate(() => {
    const s = getComputedStyle(document.documentElement);
    const get = (n: string) => s.getPropertyValue(n).trim();
    return { bg: get('--color-bg'), text: get('--color-text'), accent: get('--color-accent'), onAccent: get('--color-on-accent'), muted: get('--color-muted') };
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
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  await page.getByRole('button', { name: /ganti ke mode/i }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('tipografi memakai Plus Jakarta Sans', async ({ page }) => {
  await page.goto('/');
  const family = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  expect(family).toContain('Plus Jakarta Sans');
});
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npx playwright test tests/theme.spec.ts`
Expected: FAIL — token kosong, tidak ada toggle berlabel, font masih `Segoe UI`.

- [ ] **Step 3: Ambil font dari paket npm dan salin ke `assets/fonts/`**

Jangan menyalin URL Google Fonts secara manual (rapuh). Gunakan paket Fontsource:

```bash
npm install -D @fontsource-variable/plus-jakarta-sans @fontsource/jetbrains-mono
mkdir -p assets/fonts
ls node_modules/@fontsource-variable/plus-jakarta-sans/files/
ls node_modules/@fontsource/jetbrains-mono/files/ | grep 'latin-400-normal'
```

Salin file latin yang sesuai, misalnya:
```bash
cp node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2 assets/fonts/plus-jakarta-sans-var.woff2
cp node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2 assets/fonts/jetbrains-mono-400.woff2
```
Jika nama file berbeda, pakai hasil `ls` apa adanya. Expected: dua file ada, total ≤ 150 KB (`du -ch assets/fonts/*`).

- [ ] **Step 4: Buat `assets/css/tokens.css`**

Isi wajib: blok token light di `:root, :root[data-theme="light"]`, blok dark di `html.dark, :root[data-theme="dark"]`, `@font-face` untuk dua font dengan `font-display: swap`, dan blok kompatibilitas sementara:

```css
/* Kompatibilitas sementara untuk style.css lama — dihapus di Task 8 */
:root {
  --primary-color: var(--color-accent);
  --secondary-color: var(--color-accent);
  --text-color: var(--color-text);
  --bg-color: var(--color-bg);
  --card-bg: var(--color-surface);
  --border-color: var(--color-border);
  --nav-bg: color-mix(in srgb, var(--color-surface) 85%, transparent);
  --gradient: linear-gradient(90deg, var(--color-accent), var(--color-accent));
  --transition: all 150ms var(--ease-out);
}
html.dark {
  --text-color: var(--color-text);
  --bg-color: var(--color-bg);
  --card-bg: var(--color-surface);
  --border-color: var(--color-border);
  --nav-bg: color-mix(in srgb, var(--color-surface) 85%, transparent);
}
```

Spacing scale: `4, 8, 12, 16, 24, 32, 48, 64, 96, 128` pada `--space-1..10`. Radius: `8px`, `12px`, `16px`, `999px`. `--dur-fast: 150ms`, `--dur-base: 300ms`, `--ease-out: cubic-bezier(.2,.7,.3,1)`.

- [ ] **Step 5: Buat `assets/css/base.css`**

Isi wajib:
- `*,*::before,*::after{box-sizing:border-box}`; reset margin.
- `html{color-scheme:dark;scroll-behavior:smooth;scroll-padding-top:calc(var(--nav-h) + 16px)}`; `html[data-theme="light"]{color-scheme:light}`.
- `body{font-family:var(--font-sans);font-size:1rem;line-height:1.65;background:var(--color-bg);color:var(--color-text);-webkit-font-smoothing:antialiased}`.
- `h1,h2,h3,h4{margin:0;font-weight:600;line-height:1.2}`; `p{margin:0}`; `a{color:inherit;text-decoration:none}`; `ul[class],ol[class]{list-style:none;margin:0;padding:0}`.
- Skala heading final (h1 pakai `clamp(2.5rem,1.1rem+5.6vw,4.25rem)`, h2 `clamp(1.75rem,1.2rem+2vw,2.5rem)`), `text-wrap:balance` pada h1–h2, `text-wrap:pretty` pada p.
- `section{min-height:auto;padding:var(--space-9) 0}` untuk menimpa `min-height:100vh` lama.
- `.container{width:100%;max-width:var(--container);margin-inline:auto;padding-inline:var(--gutter)}` menimpa `.container` lama.
- `.sr-only`, `.skip-link` (tersembunyi, muncul saat `:focus-visible`).
- `:focus-visible{outline:2px solid var(--color-accent);outline-offset:3px;border-radius:4px}`.
- `img,svg{display:block;max-width:100%;height:auto}`.
- `@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}`.
- `::-webkit-scrollbar` netral (bukan gradient).

- [ ] **Step 6: Tulis `assets/js/theme.js` dan `assets/js/main.js`**

```js
// theme.js
const KEY = 'rk-theme';
const media = window.matchMedia('(prefers-color-scheme: dark)');

function apply(theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.classList.toggle('dark', theme === 'dark'); // kompatibilitas sampai Task 8
  root.style.colorScheme = theme;
  document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(theme === 'dark'));
    btn.setAttribute('aria-label', theme === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap');
  });
}

export function initTheme() {
  const stored = localStorage.getItem(KEY);
  apply(stored === 'light' || stored === 'dark' ? stored : media.matches ? 'dark' : 'light');

  document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem(KEY, next);
      apply(next);
    });
  });

  media.addEventListener('change', e => {
    if (!localStorage.getItem(KEY)) apply(e.matches ? 'dark' : 'light');
  });
}
```

`main.js`:
```js
import { initTheme } from './theme.js';
initTheme();
```

- [ ] **Step 7: Tambahkan skrip anti-flash di `<head>` sebelum CSS**

```html
<script>
  (() => {
    const s = localStorage.getItem('rk-theme');
    const d = s ? s === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    const r = document.documentElement;
    r.dataset.theme = d ? 'dark' : 'light';
    r.classList.toggle('dark', d);
    r.style.colorScheme = d ? 'dark' : 'light';
  })();
</script>
```

Ubah `<html lang="id" class="dark">` menjadi `<html lang="id" data-theme="dark">`. Urutan `<link>`: `style.css` → `assets/css/tokens.css` → `assets/css/base.css`. Tambahkan `<script type="module" src="assets/js/main.js"></script>` sebelum `</body>`. Ganti tombol tema lama menjadi `<button data-theme-toggle aria-pressed="true" aria-label="Ganti ke mode terang" class="theme-toggle">…</button>`.

Hapus dari `scripts.js`: listener `#theme-toggle` dan fungsi `updateThemeIcon()` (baris lama 186–199), agar tidak ada dua sumber kebenaran tema. Jangan memakai `id="theme-toggle"` pada tombol baru.

- [ ] **Step 8: Jalankan test sampai lulus**

Run: `npx playwright test tests/theme.spec.ts`
Expected: PASS semua. Jika kontras gagal, periksa bahwa tidak ada blok `html.dark` lama di `style.css` yang masih menang (hapus blok `:root`/`html.dark` lama seperti pada Files).

- [ ] **Step 9: Commit**

```bash
git add index.html style.css assets/css/tokens.css assets/css/base.css assets/js/theme.js assets/js/main.js assets/fonts tests/theme.spec.ts tests/helpers.ts
git commit -m "feat: design tokens, tipografi, dan theme system yang persisten"
```

---

### Task 3: Shell semantik, header/nav, metadata & SEO dasar

**Files:**
- Create: `assets/css/components.css`
- Create: `assets/js/nav.js`
- Create: `assets/img/favicon.svg`
- Create: `assets/img/og-image.png` (1200×630)
- Create: `tests/nav.spec.ts`
- Modify: `index.html` (head meta, header, nav, skip link, `<main id="main">`, footer minimal)
- Modify: `assets/js/main.js` (import `initNav`)
- Modify: `style.css` (hapus blok `.navbar*`, `.mobile-menu-btn`, `.theme-toggle`, `.nav-link*`)

**Interfaces:**
- Consumes: tokens dari Task 2 (`--nav-h`, `--color-*`, `--font-sans`).
- Produces:
  - Markup: `<a class="skip-link" href="#main">`, `<header class="site-header">`, `<button class="nav-toggle" aria-expanded="false" aria-controls="site-menu">`, `<nav id="site-menu" class="nav-sheet" aria-label="Navigasi utama">`, `<div class="nav-scrim" hidden>`, `<main id="main">`.
  - `assets/js/nav.js`: `export function initNav(): void`.
  - Anchor id tetap: `home`, `experience`, `education`, `tech-stack`, `projects`, `contact`.

- [ ] **Step 1: Tulis test nav yang gagal**

`tests/nav.spec.ts`:

```ts
import { test, expect } from '@playwright/test';

test('skip link muncul saat fokus', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: /lompat ke konten/i });
  await expect(skip).toBeVisible();
});

test('drawer mobile bisa dibuka, ditutup dengan Esc, dan fokus kembali', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const toggle = page.locator('.nav-toggle');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toHaveAccessibleName(/buka menu/i);

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(toggle).toHaveAccessibleName(/tutup menu/i);
  await expect(page.locator('html')).toHaveCSS('overflow', 'hidden');

  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toBeFocused();
  await expect(page.locator('html')).not.toHaveCSS('overflow', 'hidden');
});

test('scroll spy menandai section aktif', async ({ page }) => {
  await page.goto('/');
  await page.locator('#projects').scrollIntoViewIfNeeded();
  await expect(page.getByRole('link', { name: 'Proyek' })).toHaveAttribute('aria-current', 'location');
});

test('semua tautan nav punya target', async ({ page }) => {
  await page.goto('/');
  const broken = await page.$$eval('.nav__link', links =>
    links
      .map(a => a.getAttribute('href') ?? '')
      .filter(h => h.startsWith('#') && !document.querySelector(h)),
  );
  expect(broken).toEqual([]);
});
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npx playwright test tests/nav.spec.ts`
Expected: FAIL — tidak ada skip link/drawer berlabel `Buka menu`, tidak ada `aria-current`.

- [ ] **Step 3: Tulis metadata di `<head>`**

```html
<title>Rubby Kurniawan — Senior Backend Engineer (Golang & Rails)</title>
<meta name="description" content="Senior Backend Engineer dengan 5 tahun pengalaman membangun sistem logistik, pricing, dan inventory dengan Golang, Ruby on Rails, dan PostgreSQL." />
<link rel="canonical" href="https://rubbykurniawan.dev/" />
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml" />
<meta name="theme-color" content="#0B0F14" media="(prefers-color-scheme: dark)" />
<meta name="theme-color" content="#FAFAF9" media="(prefers-color-scheme: light)" />
<meta property="og:type" content="website" />
<meta property="og:title" content="Rubby Kurniawan — Senior Backend Engineer" />
<meta property="og:description" content="Golang & Ruby on Rails. Sistem logistik, pricing, dan inventory yang dipakai harian." />
<meta property="og:image" content="https://rubbykurniawan.dev/assets/img/og-image.png" />
<meta property="og:url" content="https://rubbykurniawan.dev/" />
<meta name="twitter:card" content="summary_large_image" />
```

Ganti domain jika hosting berbeda. Tambahkan JSON-LD `Person` (nama, jobTitle, url, sameAs: LinkedIn, GitHub, Instagram).

- [ ] **Step 4: Tulis markup shell + nav**

Struktur wajib:

```html
<body>
  <a class="skip-link" href="#main">Lompat ke konten</a>
  <header class="site-header">
    <div class="container site-header__inner">
      <a class="brand" href="#home">Rubby Kurniawan</a>
      <button class="nav-toggle" aria-expanded="false" aria-controls="site-menu" aria-label="Buka menu">
        <span></span><span></span>
      </button>
      <nav id="site-menu" class="nav-sheet" aria-label="Navigasi utama">
        <ul class="nav__list">
          <li><a class="nav__link" href="#home">Beranda</a></li>
          <li><a class="nav__link" href="#experience">Pengalaman</a></li>
          <li><a class="nav__link" href="#education">Pendidikan</a></li>
          <li><a class="nav__link" href="#tech-stack">Teknologi</a></li>
          <li><a class="nav__link" href="#projects">Proyek</a></li>
          <li><a class="nav__link" href="#contact">Kontak</a></li>
          <li><button class="theme-toggle" data-theme-toggle aria-pressed="true" aria-label="Ganti ke mode terang"><svg …/></button></li>
        </ul>
      </nav>
      <div class="nav-scrim" hidden></div>
    </div>
  </header>
  <main id="main">…section lama tetap di sini sampai task terkait…</main>
  <footer class="site-footer">…</footer>
</body>
```

Catatan: hapus item nav "Feedback"; section `#feedback` tetap ada sampai Task 6.

- [ ] **Step 5: Tulis `assets/css/components.css` untuk header/nav**

Nilai wajib:
- `.site-header{position:sticky;top:0;z-index:50;height:var(--nav-h);background:color-mix(in srgb,var(--color-bg) 85%,transparent);backdrop-filter:blur(12px);border-bottom:1px solid transparent}`; `.site-header.is-scrolled{border-color:var(--color-border)}`.
- `.brand` memakai `--color-text` (bukan gradient), `font-weight:600`, `letter-spacing:-.01em`.
- `.nav__list{display:flex;gap:var(--space-1);list-style:none}`; `.nav__link{padding:8px 12px;border-radius:var(--radius-sm);color:var(--color-muted)}`; hover/`[aria-current]` → `color:var(--color-text);background:var(--color-surface-2)`.
- ≥768: sembunyikan `.nav-toggle`, tampilkan nav inline.
- <768: `.nav-sheet{position:fixed;inset:0 0 0 auto;width:min(88vw,360px);height:100dvh;transform:translateX(100%);transition:transform var(--dur-base) var(--ease-out);background:var(--color-surface);padding:calc(var(--nav-h) + 24px) 24px 24px;display:flex;flex-direction:column;z-index:60}`; `.is-open{transform:none}`; `.nav-scrim{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:55}`; `.nav-scrim[hidden]{display:none}`.
- `.nav-toggle` 44×44, tiga garis → X saat `[aria-expanded="true"]`.
- `.skip-link{position:fixed;top:-100px;left:16px;z-index:100;padding:12px 16px;background:var(--color-accent);color:var(--color-on-accent)}`; `:focus{top:12px}`.

- [ ] **Step 6: Tulis `assets/js/nav.js`**

Wajib menangani: toggle `aria-expanded`, `aria-label` (`Buka menu`/`Tutup menu`), kelas `.is-open`, `nav-scrim.hidden`, `html.style.overflow`, `Esc`, klik scrim, klik link, focus trap (Tab/Shift+Tab di dalam sheet saat terbuka), kembalikan fokus ke toggle. Scroll spy dengan satu `IntersectionObserver`, `rootMargin: '-45% 0px -50% 0px'`, set `aria-current="location"` pada link yang cocok. Header `.is-scrolled` memakai satu listener scroll `{ passive: true }` + `requestAnimationFrame`.

- [ ] **Step 7: Jalankan test sampai lulus**

Run: `npx playwright test tests/nav.spec.ts`
Expected: PASS. Drawer harus bisa ditutup lewat tombol yang terlihat (tombol toggle berubah jadi X dan tetap di atas sheet), `Esc`, dan scrim.

- [ ] **Step 8: Commit**

```bash
git add index.html style.css assets/css/components.css assets/js/nav.js assets/js/main.js assets/img/favicon.svg assets/img/og-image.png tests/nav.spec.ts
git commit -m "feat: shell semantik, navigasi responsif, dan metadata SEO"
```

---

### Task 4: Rebuild hero (P0 clipping, urutan mobile, LCP)

**Files:**
- Create: `assets/css/sections.css`
- Create: `tests/hero.spec.ts`
- Modify: `index.html` (section `#home`)
- Modify: `style.css` (hapus seluruh blok hero: `#home`, `.home-*`, `.profile-*`, `.hero-*`, `.cta-*`, `.stat-*`, `.tech-stack-preview`, `.tech-icon*`, `.scroll-*`, `.animated-background`, `.particle*`, `.code-snippet*`, `.greeting-text`, `.gradient-text`, `.typing-*`, `@keyframes` terkait)

**Interfaces:**
- Consumes: token + base + components.
- Produces:
  - Markup: `.hero`, `.hero__inner`, `.hero__copy`, `.hero__eyebrow`, `.hero__title`, `.hero__role`, `.hero__lead`, `.hero__actions`, `.hero__media`, `.hero__portrait`, `.hero__stats`, `.stat`, `.btn`, `.btn--primary`, `.btn--ghost`, `.badge`.
  - `data-count-to` untuk angka statistik (dipakai Task 8).

- [ ] **Step 1: Tulis test hero yang gagal**

`tests/hero.spec.ts`:

```ts
import { test, expect } from '@playwright/test';

for (const vp of [
  { name: 'laptop', width: 1280, height: 720 },
  { name: 'laptop-hd', width: 1366, height: 768 },
  { name: 'tablet', width: 834, height: 1112 },
  { name: 'mobile', width: 390, height: 844 },
]) {
  test(`tidak ada clipping/overlap hero di ${vp.name}`, async ({ page }) => {
    await page.setViewportSize(vp);
    await page.goto('/');

    const overlap = await page.evaluate(() => {
      const cta = document.querySelector('.hero__actions')!.getBoundingClientRect();
      const stats = document.querySelector('.hero__stats')!.getBoundingClientRect();
      const media = document.querySelector('.hero__media')!.getBoundingClientRect();
      const intersects = (a: DOMRect, b: DOMRect) =>
        a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
      return { ctaStats: intersects(cta, stats), ctaMedia: intersects(cta, media) };
    });
    expect(overlap.ctaStats).toBe(false);
    expect(overlap.ctaMedia).toBe(false);
  });
}

test('nama di layar pertama mobile dan tidak diketik', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const box = await page.locator('.hero__title').boundingBox();
  expect(box!.y).toBeLessThan(300);
  await expect(page.locator('.hero__lead')).toContainText('5 tahun');
  await page.waitForTimeout(400);
  await expect(page.locator('.hero__lead')).not.toBeEmpty();
});

test('h1 adalah LCP tanpa opacity delay', async ({ page }) => {
  await page.goto('/');
  const opacity = await page.locator('.hero__title').evaluate(el => getComputedStyle(el).opacity);
  expect(opacity).toBe('1');
});
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npx playwright test tests/hero.spec.ts`
Expected: FAIL — elemen `.hero__*` belum ada.

- [ ] **Step 3: Tulis markup hero final**

```html
<section id="home" class="hero">
  <div class="container hero__inner">
    <div class="hero__copy">
      <p class="hero__eyebrow"><span class="badge"><span class="badge__dot"></span>Tersedia untuk peran senior</span></p>
      <h1 class="hero__title">Rubby Kurniawan</h1>
      <p class="hero__role">Senior Backend Engineer · Golang &amp; Ruby on Rails</p>
      <p class="hero__lead">5 tahun membangun sistem logistik, pricing, dan inventory yang dipakai harian — dari desain API sampai optimasi query PostgreSQL.</p>
      <div class="hero__actions">
        <a class="btn btn--primary" href="mailto:rubbyk21@gmail.com">Email saya</a>
        <a class="btn btn--ghost" href="#projects">Lihat studi kasus</a>
      </div>
    </div>
    <figure class="hero__media">
      <img class="hero__portrait" src="profile-photo.jpg" alt="Rubby Kurniawan" width="960" height="1200" fetchpriority="high" decoding="async" />
    </figure>
    <dl class="hero__stats">
      <div class="stat"><dt class="stat__label">Tahun pengalaman</dt><dd class="stat__value" data-count-to="5">5+</dd></div>
      <div class="stat"><dt class="stat__label">Rilis produksi</dt><dd class="stat__value" data-count-to="20">20+</dd></div>
      <div class="stat"><dt class="stat__label">Studi kasus</dt><dd class="stat__value" data-count-to="4">4</dd></div>
    </dl>
  </div>
</section>
```

- [ ] **Step 4: Tulis `.hero` di `sections.css`**

Nilai wajib:
```css
.hero { position: relative; padding: calc(var(--nav-h) + var(--space-7)) 0 var(--space-8); min-height: clamp(640px, 92svh, 900px); display: grid; align-items: center; }
.hero__inner { display: grid; gap: var(--space-6); }
.hero__title { font-size: clamp(2.5rem, 1.1rem + 5.6vw, 4.25rem); line-height: 1.05; letter-spacing: -0.02em; margin: 0; }
.hero__role { font-family: var(--font-mono); color: var(--color-accent); font-size: clamp(1rem, .9rem + .5vw, 1.25rem); margin: var(--space-2) 0 0; }
.hero__lead { max-width: 60ch; color: var(--color-muted); margin: var(--space-4) 0 0; font-size: 1.0625rem; }
.hero__actions { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-top: var(--space-5); }
.hero__media { margin: 0; justify-self: center; }
.hero__portrait { width: min(100%, 380px); aspect-ratio: 4 / 5; object-fit: cover; border-radius: var(--radius-lg); border: 1px solid var(--color-border); }
.hero__stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-3); border-top: 1px solid var(--color-border); padding-top: var(--space-4); margin: 0; }
.stat__value { font-family: var(--font-mono); font-size: 1.5rem; margin: 0; }
.stat__label { color: var(--color-muted); font-size: .875rem; }
@media (min-width: 1024px) {
  .hero__inner { grid-template-columns: minmax(0, 1.15fr) minmax(280px, .85fr); grid-template-areas: "copy media" "stats stats"; column-gap: var(--space-8); }
  .hero__copy { grid-area: copy; }
  .hero__media { grid-area: media; }
  .hero__stats { grid-area: stats; }
}
```

Tidak boleh ada `height: 100vh`, `overflow: hidden`, atau posisi absolut pada `.hero`. Mobile: urutan DOM = copy → media → stats, sehingga `h1` di atas.

- [ ] **Step 5: Hapus CSS hero lama dan aset dekoratif**

Hapus dari `style.css` semua selector yang disebut pada Files. Hapus dari `index.html`: `#loading-screen`, `.scroll-progress-bar`, `.floating-actions`, `.bg-animated`, `.animated-background`, `.code-snippets-bg`, `.scroll-indicator`, foto profil berlapis ring, dan blok tech-stack preview (teknologi punya section sendiri). Hapus juga `#loading-screen` handler di `scripts.js` beserta dua blok animasi ketik.

- [ ] **Step 6: Jalankan test sampai lulus**

Run: `npx playwright test tests/hero.spec.ts tests/layout.spec.ts tests/theme.spec.ts`
Expected: PASS. Jika `layout.spec` masih memakai `inner = firstElementChild`, tambahkan fallback `.hero__inner` sudah ada, jadi lolos.

- [ ] **Step 7: Verifikasi visual cepat**

Run: `npx playwright test tests/hero.spec.ts --headed` atau `npm run dev` lalu buka `http://localhost:8765` pada 1280×720 dan 390×844.
Expected: nama + role + CTA terlihat; foto tidak terpotong; tidak ada pill yang menimpa CTA.

- [ ] **Step 8: Commit**

```bash
git add index.html style.css assets/css/sections.css scripts.js tests/hero.spec.ts
git commit -m "fix: rebuild hero agar tidak terpotong dan identitas terlihat di mobile"
```

---

### Task 5: Pipeline gambar & budget performa

**Files:**
- Create: `scripts/optimize-images.mjs`
- Create: `assets/img/**` (hasil generate)
- Create: `tests/perf.spec.ts`
- Modify: `index.html` (portrait `<picture>` + `srcset`; semua gambar proyek nanti memakai pola yang sama di Task 7)
- Modify: `package.json` (script `images` sudah ada dari Task 1)

**Interfaces:**
- Consumes: `profile-photo.jpg`, `image/*.png`.
- Produces:
  - `assets/img/profile-{480,720,960}.{avif,webp,jpg}`
  - `assets/img/projects/{slug}-cover-{640,1024,1600}.{avif,webp,jpg}` dengan `slug` ∈ `ara`, `stock-card`, `pricing`, `bpm`.
  - `npm run images` idempoten.

- [ ] **Step 1: Tulis test budget yang gagal**

`tests/perf.spec.ts`:

```ts
import { test, expect } from '@playwright/test';
import { statSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

test('aset gambar yang di-load pertama ≤ 1,2 MB', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  const bytes = await page.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .filter(e => (e as PerformanceResourceTiming).initiatorType === 'img')
      .reduce((sum, e) => sum + ((e as PerformanceResourceTiming).transferSize || 0), 0),
  );
  expect(bytes).toBeLessThan(1_200_000);
});

test('foto profil ≤ 150 KB dan punya srcset', async ({ page }) => {
  await page.goto('/');
  const img = page.locator('.hero__portrait');
  const srcset = await img.getAttribute('srcset');
  expect(srcset).toContain('480w');
  expect(srcset).toContain('960w');
  const file = join(process.cwd(), 'assets/img/profile-960.webp');
  expect(statSync(file).size).toBeLessThan(150_000);
});

test('gambar proyek punya dimensi intrinsik dan lazy di bawah fold', async ({ page }) => {
  await page.goto('/');
  const bad = await page.$$eval('img', imgs =>
    imgs
      .filter(i => !i.getAttribute('width') || !i.getAttribute('height'))
      .map(i => i.src),
  );
  expect(bad).toEqual([]);
  const covers = await page.$$eval('.project-card img', imgs => imgs.map(i => i.getAttribute('loading')));
  expect(covers.every(v => v === 'lazy')).toBe(true);
});

test('setiap file gambar ≤ 300 KB dan total transfer setelah scroll ≤ 3 MB', async ({ page }) => {
  await page.goto('/');
  for (let y = 0; y < await page.evaluate(() => document.body.scrollHeight); y += 600) {
    await page.evaluate(top => window.scrollTo(0, top), y);
    await page.waitForTimeout(120);
  }
  await page.waitForLoadState('networkidle');
  const bytes = await page.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .filter(e => (e as PerformanceResourceTiming).initiatorType === 'img')
      .reduce((sum, e) => sum + ((e as PerformanceResourceTiming).transferSize || 0), 0),
  );
  expect(bytes).toBeLessThan(3_000_000);

  const dir = join(process.cwd(), 'assets/img');
  const walk = (d: string): string[] =>
    readdirSync(d, { withFileTypes: true }).flatMap(e =>
      e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)],
    );
  const oversized = walk(dir).filter(f => statSync(f).size > 300_000);
  expect(oversized).toEqual([]);
});
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npx playwright test tests/perf.spec.ts`
Expected: FAIL — `assets/img` belum ada; halaman memuat 17 MB.

- [ ] **Step 3: Tulis `scripts/optimize-images.mjs`**

Perilaku wajib:
- Input profil `profile-photo.jpg` → resize `480`, `720`, `960` lebar, `fit: 'cover'`, `position: 'top'` (wajah tidak terpotong), output `assets/img/profile-{w}.{avif,webp,jpg}`.
- Input proyek (map slug → file): `ara → image/ara-core.png`, `stock-card → image/KS-Product.png`, `pricing → image/pricing-core.png`, `bpm → image/bpm-schedule.png`, plus gambar galeri `image/*` dengan slug `ara-2`, `stock-card-2`, dst.
- Cover: `resize({ width: w, height: Math.round(w * 0.625), fit: 'cover' })`, lebar `640/1024/1600`, AVIF quality 55, WebP 70, JPEG 78, `mozjpeg: true`, `effort: 5`.
- `mkdir -p` rekursif; `console.log(file, size)`.

Run: `npm run images`
Expected: semua file terbentuk; `assets/img/profile-960.webp` < 150 KB.

- [ ] **Step 4: Ganti gambar hero dengan `<picture>`**

```html
<figure class="hero__media">
  <picture>
    <source type="image/avif" srcset="assets/img/profile-480.avif 480w, assets/img/profile-720.avif 720w, assets/img/profile-960.avif 960w" sizes="(min-width: 1024px) 380px, 60vw" />
    <source type="image/webp" srcset="assets/img/profile-480.webp 480w, assets/img/profile-720.webp 720w, assets/img/profile-960.webp 960w" sizes="(min-width: 1024px) 380px, 60vw" />
    <img class="hero__portrait" src="assets/img/profile-720.jpg" width="960" height="1200" alt="Rubby Kurniawan" fetchpriority="high" decoding="async" />
  </picture>
</figure>
```

- [ ] **Step 5: Jalankan test sampai lulus**

Run: `npm run images && npx playwright test tests/perf.spec.ts`
Expected: PASS. Jika first-load masih > 1,2 MB, pastikan semua gambar proyek masih memakai `image/*.png` lama — ganti sementara dengan `loading="lazy"` + `width/height` (Task 7 memakai aset baru).

- [ ] **Step 6: Commit**

```bash
git add scripts/optimize-images.mjs assets/img index.html tests/perf.spec.ts
git commit -m "perf: pipeline gambar AVIF/WebP responsif dan budget aset"
```

---

### Task 6: Section Pengalaman, Pendidikan, Teknologi, Kontak; hapus Feedback

**Files:**
- Create: `tests/sections.spec.ts`
- Modify: `index.html` (`#experience`, `#education`, `#tech-stack`, `#contact`, footer; hapus `#feedback`)
- Modify: `assets/css/sections.css`
- Modify: `assets/css/components.css` (tombol, tag, panel)
- Modify: `scripts.js` (hapus `toggleDescription` dan blok terkait)

**Interfaces:**
- Consumes: token, base, components, aset dari Task 5.
- Produces:
  - `.section`, `.section__head`, `.eyebrow`, `.section__title`, `.section__lead`
  - `.timeline`, `.timeline__item`, `.timeline__meta`, `.timeline__body`, `.timeline__role`, `.timeline__company`, `.timeline__list`
  - `.stack-grid`, `.stack-group`, `.stack-group__title`, `.stack-list`, `.stack-item`
  - `.contact-panel`, `.contact-panel__actions`, `.contact-links`
  - `.site-footer`
  - `#copy-email` (tombol salin) — perilaku di Task 8.

- [ ] **Step 1: Tulis test section yang gagal**

`tests/sections.spec.ts`:

```ts
import { test, expect } from '@playwright/test';

test('experience memuat perusahaan, periode, dan hasil', async ({ page }) => {
  await page.goto('/');
  const first = page.locator('.timeline__item').first();
  await expect(first.locator('.timeline__company')).toContainText(/Jakarta|NDA/i);
  await expect(first.locator('.timeline__meta')).toContainText(/\d{4}/);
  expect(await first.locator('.timeline__list li').count()).toBeGreaterThanOrEqual(3);
});

test('tidak ada skill bar persentase', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.skill-bar')).toHaveCount(0);
  await expect(page.getByText(/^80%$/)).toHaveCount(0);
});

test('teknologi dikelompokkan tanpa persentase', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.stack-group')).toHaveCount(4);
  await expect(page.locator('.stack-item').first()).toBeVisible();
});

test('feedback form pihak ketiga dihapus dan kontak satu tujuan', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#feedback')).toHaveCount(0);
  await expect(page.locator('iframe')).toHaveCount(0);
  await expect(
    page.locator('#contact').getByRole('link', { name: /email saya/i }),
  ).toBeVisible();
});

test('footer memakai tahun berjalan', async ({ page }) => {
  await page.goto('/');
  const year = new Date().getFullYear().toString();
  await expect(page.locator('.site-footer')).toContainText(year);
});
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npx playwright test tests/sections.spec.ts`
Expected: FAIL — belum ada `.timeline__company`, skill bar masih ada, `#feedback` masih ada, tahun 2025.

- [ ] **Step 3: Tulis ulang bagian Experience**

Gunakan dua entri dengan data pasti (sesuaikan hanya jika pemilik memberi data lain):

```html
<section id="experience" class="section">
  <div class="container">
    <header class="section__head">
      <p class="eyebrow">Pengalaman</p>
      <h2 class="section__title">Membangun sistem yang dipakai setiap hari</h2>
      <p class="section__lead">Fokus pada backend yang andal: API, integrasi, dan data.</p>
    </header>
    <ol class="timeline">
      <li class="timeline__item">
        <p class="timeline__meta">2021 — sekarang</p>
        <div class="timeline__body">
          <h3 class="timeline__role">Senior Backend Engineer</h3>
          <p class="timeline__company">Perusahaan produk (NDA) · Jakarta</p>
          <ul class="timeline__list">
            <li>Merancang API dan mikroservis Golang/Rails untuk modul logistik, pricing, dan inventory.</li>
            <li>Mengoptimalkan query PostgreSQL/MySQL pada alur transaksi dan perhitungan stok.</li>
            <li>Menerapkan pipeline CI/CD dan berkolaborasi dengan tim frontend serta mobile.</li>
          </ul>
        </div>
      </li>
      <li class="timeline__item">
        <p class="timeline__meta">2020 — 2021</p>
        <div class="timeline__body">
          <h3 class="timeline__role">Backend Developer — Travel Haji &amp; Umrah</h3>
          <p class="timeline__company">Proyek khusus · 6 bulan</p>
          <ul class="timeline__list">
            <li>Membangun reservasi, autentikasi pengguna, dan integrasi pembayaran elektronik.</li>
            <li>Mengembangkan notifikasi status perjalanan untuk operasional dan jamaah.</li>
            <li>Menjaga konsistensi data booking lintas modul.</li>
          </ul>
        </div>
      </li>
    </ol>
  </div>
</section>
```

- [ ] **Step 4: Tulis ulang Pendidikan dan Teknologi**

Pendidikan: `.timeline` satu item (2016–2023, Langlangbuana University, Bachelor of Information Technology), tanpa `min-height`.

Teknologi: 4 `.stack-group`:
1. **Bahasa** — Go, Ruby, SQL, JavaScript
2. **Framework** — Ruby on Rails, Laravel, jQuery
3. **Data** — PostgreSQL, MySQL
4. **Web & API** — HTML, CSS, REST API

Setiap item: `<li class="stack-item"><svg aria-hidden="true">…</svg><span>Go</span></li>`. Ikon memakai SVG inline sederhana (huruf/monogram bila logo tidak tersedia); jangan memakai Font Awesome.

- [ ] **Step 5: Tulis ulang Kontak dan Footer**

```html
<section id="contact" class="section">
  <div class="container">
    <div class="contact-panel">
      <p class="eyebrow">Kontak</p>
      <h2 class="section__title">Ada peran yang cocok?</h2>
      <p class="section__lead">Saya terbuka untuk posisi senior backend, terutama Golang dan Ruby on Rails.</p>
      <div class="contact-panel__actions">
        <a class="btn btn--primary" href="mailto:rubbyk21@gmail.com?subject=Peran%20Senior%20Backend">Email saya</a>
        <button class="btn btn--ghost" id="copy-email" data-email="rubbyk21@gmail.com">Salin email</button>
      </div>
      <ul class="contact-links">
        <li><a href="https://www.linkedin.com/in/rubby-kurniawan-85b739155" rel="me">LinkedIn</a></li>
        <li><a href="https://github.com/rubbykurniawan" rel="me">GitHub</a></li>
        <li><a href="https://www.instagram.com/rubby_kurniawan_/" rel="me">Instagram</a></li>
      </ul>
    </div>
  </div>
</section>
```

Footer: nama, role, tiga tautan sosial dengan URL yang sama seperti kontak, `© <span id="year"></span> Rubby Kurniawan`. Hapus section `#feedback` dan item nav-nya (sudah dihapus di Task 3).

- [ ] **Step 6: Tulis CSS section**

Wajib:
- `.section{padding-block:var(--space-8)}` dan `@media (min-width:768px){.section{padding-block:var(--space-9)}}`.
- `.eyebrow{font-family:var(--font-mono);font-size:.75rem;letter-spacing:.12em;text-transform:uppercase;color:var(--color-accent);margin:0 0 var(--space-2)}`.
- `.section__title{margin:0;max-width:24ch}`; `.section__lead{color:var(--color-muted);max-width:60ch;margin-top:var(--space-2)}`.
- Timeline: rail 1px `--color-border`; `meta` mono 0.875rem muted; desktop grid `160px 1fr` dengan `gap: var(--space-5)`.
- Stack: grid `repeat(auto-fit,minmax(240px,1fr))`; item dalam flex wrap; border-top tipis, tanpa kartu berbayang.
- Contact panel: `border:1px solid var(--color-border); border-radius:var(--radius-lg); padding:var(--space-7); background:var(--color-surface)`; tanpa gradient.
- Footer: border-top, padding 32/48, teks muted.

- [ ] **Step 7: Jalankan test sampai lulus**

Run: `npx playwright test tests/sections.spec.ts`
Expected: PASS. Tambahkan `initYear()` sementara di `main.js` (`document.getElementById('year').textContent = new Date().getFullYear()`) agar test tahun lolos; Task 8 memindahkannya ke `motion.js`.

- [ ] **Step 8: Commit**

```bash
git add index.html assets/css/sections.css assets/css/components.css scripts.js assets/js/main.js tests/sections.spec.ts
git commit -m "feat: konten pengalaman, teknologi, kontak baru; hapus form feedback"
```

---

### Task 7: Studi kasus proyek + dialog galeri

**Files:**
- Create: `assets/js/gallery.js`
- Create: `tests/projects.spec.ts`
- Modify: `index.html` (`#projects` + satu `<dialog>` + `<template>` per proyek)
- Modify: `assets/css/components.css` (kartu, tag, dialog, galeri)
- Modify: `assets/css/sections.css` (grid proyek)
- Modify: `assets/js/main.js` (import `initGallery`)
- Modify: `scripts.js` (hapus blok lightbox lama: `openImagePopup`, `closeImagePopup`, `navigatePopupImage`, `updateImageCounter`, listener terkait)
- Modify: `index.html` (hapus `#image-popup`)

**Interfaces:**
- Consumes: aset `assets/img/projects/*` dari Task 5.
- Produces:
  - `[data-project-trigger="ara|stock-card|pricing|bpm"]` (tombol)
  - `<template id="tpl-project-ara">` berisi konten studi kasus
  - `<dialog id="project-dialog">` dengan `aria-labelledby="project-dialog-title"`, `[data-dialog-close]`, `.dialog__gallery`, `[data-gallery-thumb]`
  - `assets/js/gallery.js`: `export function initGallery(): void`.

- [ ] **Step 1: Tulis test proyek yang gagal**

`tests/projects.spec.ts`:

```ts
import { test, expect } from '@playwright/test';
import { expectNoSeriousA11y } from './helpers';

test('setiap kartu proyek membuka dialog studi kasus', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.project-card')).toHaveCount(4);
  const triggers = page.locator('[data-project-trigger]');
  expect(await triggers.count()).toBeGreaterThanOrEqual(4);

  await triggers.first().click();
  const dialog = page.locator('#project-dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('.dialog__title')).not.toBeEmpty();
  await expect(dialog.locator('.case-study__section')).toHaveCount(3);
});

test('dialog bisa ditutup dengan Esc dan mengembalikan fokus', async ({ page }) => {
  await page.goto('/');
  const trigger = page.locator('[data-project-trigger]').first();
  await trigger.click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#project-dialog')).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

test('galeri bisa dioperasikan dengan keyboard', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-project-trigger]').first().click();
  const thumbs = page.locator('[data-gallery-thumb]');
  expect(await thumbs.count()).toBeGreaterThan(1);
  await thumbs.nth(1).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.dialog__figure img')).toHaveAttribute('src', /ara-2|set-zone/);
});

test('kartu proyek bebas pelanggaran aksesibilitas', async ({ page }) => {
  await page.goto('/');
  await page.locator('#projects').scrollIntoViewIfNeeded();
  await expectNoSeriousA11y(page);
});
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npx playwright test tests/projects.spec.ts`
Expected: FAIL — belum ada `[data-project-trigger]` dan dialog.

- [ ] **Step 3: Tulis markup kartu proyek**

Setiap kartu:

```html
<article class="project-card">
  <a class="project-card__cover" href="#project-ara" data-project-trigger="ara" aria-haspopup="dialog">
    <picture>
      <source type="image/avif" srcset="assets/img/projects/ara-cover-640.avif 640w, assets/img/projects/ara-cover-1024.avif 1024w, assets/img/projects/ara-cover-1600.avif 1600w" sizes="(min-width: 768px) 50vw, 100vw" />
      <source type="image/webp" srcset="assets/img/projects/ara-cover-640.webp 640w, assets/img/projects/ara-cover-1024.webp 1024w, assets/img/projects/ara-cover-1600.webp 1600w" sizes="(min-width: 768px) 50vw, 100vw" />
      <img src="assets/img/projects/ara-cover-1024.jpg" width="1024" height="640" alt="Tangkapan layar modul Automation Route Assignments" loading="lazy" decoding="async" />
    </picture>
  </a>
  <div class="project-card__body">
    <p class="project-card__meta">2024 · Backend</p>
    <h3 class="project-card__title">Automation Route Assignments (ARA)</h3>
    <p class="project-card__summary">Penjadwalan rute otomatis untuk armada distribusi, terintegrasi dengan aplikasi mobile dan CMS.</p>
    <ul class="tag-list"><li class="tag">Ruby on Rails</li><li class="tag">PostgreSQL</li><li class="tag">REST API</li></ul>
    <a class="project-card__cta" href="#project-ara" data-project-trigger="ara">Baca studi kasus <span aria-hidden="true">→</span></a>
  </div>
</article>
```

Gunakan tahun yang benar; jika tidak diketahui, hapus bagian tahun dan sisakan peran.

- [ ] **Step 4: Tulis konten `<template>` per proyek**

Struktur di dalam template:

```html
<template id="tpl-project-ara">
  <h2 id="project-dialog-title" class="dialog__title">Automation Route Assignments (ARA)</h2>
  <p class="dialog__meta">Ruby on Rails · PostgreSQL · REST API</p>
  <figure class="dialog__figure">
    <img alt="Peta rute ARA" width="1600" height="1000" />
  </figure>
  <ul class="dialog__gallery">
    <li><button type="button" data-gallery-thumb data-src="assets/img/projects/ara-2-1024.jpg" data-alt="Pengaturan zona rute">…thumbnail…</button></li>
  </ul>
  <section class="case-study__section"><h3>Konteks</h3><p>…</p></section>
  <section class="case-study__section"><h3>Masalah</h3><p>…</p></section>
  <section class="case-study__section"><h3>Pendekatan &amp; hasil</h3><p>…</p></section>
</template>
```

Konten wajib mengikuti formula audit (konteks → masalah → pendekatan/hasil). Perbaiki deskripsi "Pricing" yang saat ini menceritakan API Gateway JWT padahal judulnya Pricing.

- [ ] **Step 5: Tulis dialog dan CSS**

```html
<dialog id="project-dialog" class="dialog" aria-labelledby="project-dialog-title">
  <div class="dialog__panel">
    <button type="button" class="dialog__close" data-dialog-close aria-label="Tutup studi kasus">×</button>
    <div class="dialog__content"></div>
  </div>
</dialog>
```

CSS wajib: `dialog::backdrop{background:rgba(0,0,0,.65);backdrop-filter:blur(4px)}`; `.dialog{max-width:min(960px,92vw);max-height:90dvh;border:1px solid var(--color-border);border-radius:var(--radius-lg);background:var(--color-surface);color:var(--color-text);padding:0}`; `.dialog__panel{overflow:auto;max-height:90dvh;padding:var(--space-6)}`; close 44×44 `position:sticky;top:0;margin-left:auto`; thumbnail aktif `outline:2px solid var(--color-accent)`.

- [ ] **Step 6: Tulis `assets/js/gallery.js`**

Wajib:
- Delegasi klik pada `[data-project-trigger]` → cari `<template id="tpl-project-{slug}">`, clone ke `.dialog__content`, `dialog.showModal()`, simpan `document.activeElement` sebagai `lastTrigger`.
- `dialog.addEventListener('close', () => lastTrigger?.focus())` → memenuhi syarat fokus kembali.
- `[data-dialog-close]` → `dialog.close()`.
- Delegasi klik pada `[data-gallery-thumb]` → ganti `src`/`alt` gambar utama dan set `aria-current="true"` pada thumb.
- Klik backdrop (`e.target === dialog`) → `dialog.close()`.
- Tidak perlu focus trap manual: `<dialog>.showModal()` sudah menahannya; tetap pastikan konten dialog punya minimal satu fokus.

- [ ] **Step 7: Jalankan test sampai lulus**

Run: `npx playwright test tests/projects.spec.ts`
Expected: PASS. Jika `Enter` pada thumbnail tidak memicu klik, pastikan elemennya `<button type="button">`.

- [ ] **Step 8: Commit**

```bash
git add index.html assets/css/components.css assets/css/sections.css assets/js/gallery.js assets/js/main.js scripts.js tests/projects.spec.ts
git commit -m "feat: studi kasus proyek dengan dialog galeri yang aksesibel"
```

---

### Task 8: Motion, a11y polish, SEO, bersih-bersih, QA final

**Files:**
- Create: `assets/js/motion.js`
- Create: `robots.txt`
- Create: `sitemap.xml`
- Create: `README.md`
- Create: `tests/a11y.spec.ts`
- Modify: `assets/js/main.js` (import `initReveal`, `initCounters`, `initCopyEmail`, `initYear`)
- Modify: `index.html` (hapus `style.css` dan `scripts.js`; tambah `data-reveal`; `<script type="module" src="assets/js/main.js" defer>`)
- Modify: `assets/css/tokens.css` (hapus alias kompatibilitas)
- Modify: `assets/css/base.css` (final `scroll-behavior`)
- Delete: `style.css`, `scripts.js`, `image/ara-ed.png`, `image/approval-pricing.png` (gambar mentah lain tetap disimpan sebagai input pipeline)

**Interfaces:**
- Consumes: semua task sebelumnya.
- Produces:
  - `motion.js`: `export function initReveal(): void`, `export function initCounters(): void`, `export function initCopyEmail(): void`, `export function initYear(): void`.
  - Halaman final tanpa dependensi eksternal dan tanpa `style.css`/`scripts.js`.

- [ ] **Step 1: Tulis test a11y & motion yang gagal**

`tests/a11y.spec.ts`:

```ts
import { test, expect } from '@playwright/test';
import { expectNoSeriousA11y } from './helpers';

test('tidak ada pelanggaran axe serious/critical', async ({ page }) => {
  await page.goto('/');
  await expectNoSeriousA11y(page);
});

test('reduced motion mematikan transisi', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const maxMs = await page.$$eval('[data-reveal], .btn, .nav-sheet', els =>
    Math.max(
      ...els.map(el => parseFloat(getComputedStyle(el).transitionDuration || '0s') * 1000),
    ),
  );
  expect(maxMs).toBeLessThanOrEqual(0.1);
});

test('tidak ada fokus ke elemen tak terlihat', async ({ page }) => {
  await page.goto('/');
  const invisible = [];
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return { tag: el.tagName, opacity: s.opacity, w: r.width, h: r.height, display: s.display };
    });
    if (info.opacity === '0' || info.w === 0 || info.h === 0 || info.display === 'none') invisible.push(info);
  }
  expect(invisible).toEqual([]);
});

test('tidak ada resource pihak ketiga', async ({ page }) => {
  const external: string[] = [];
  page.on('request', r => {
    const u = new URL(r.url());
    if (u.hostname !== 'localhost' && u.protocol.startsWith('http')) external.push(u.href);
  });
  await page.goto('/');
  expect(external).toEqual([]);
});
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npx playwright test tests/a11y.spec.ts`
Expected: FAIL — ada font/ikon CDN, FAB tak terlihat, animasi tanpa reduced-motion, dan pelanggaran axe.

- [ ] **Step 3: Tulis `assets/js/motion.js`**

`initReveal`: `IntersectionObserver` pada `[data-reveal]` dengan `threshold: 0.15`, `rootMargin: '0px 0px -10%'`; tambah `.is-visible`, lalu `unobserve`. Jika `matchMedia('(prefers-reduced-motion: reduce)').matches`, langsung tambah `.is-visible` ke semua dan tidak membuat observer.
`initCounters`: baca `[data-count-to]`, animasi angka 5 → 20 → 4 hanya jika tidak reduced-motion; tanpa `+` palsu, gunakan `textContent = value + (suffix ?? '')` dan `data-suffix="+"` bila perlu.
`initCopyEmail`: tombol `#copy-email` → `navigator.clipboard.writeText(dataset.email)`, label berubah "Tersalin" 2 detik, `aria-live="polite"` pada status.
`initYear`: `#year` → tahun berjalan.

- [ ] **Step 4: Hapus CDN, AOS, Font Awesome, dan skrip lama**

Dari `index.html` hapus:
```html
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/aos/2.3.4/aos.css">
<script src="https://cdnjs.cloudflare.com/ajax/libs/aos/2.3.4/aos.js"></script>
<script src="scripts.js"></script>
<link rel="stylesheet" href="style.css">
```
Ganti semua `<i class="fa…">` dengan SVG inline atau hapus jika dekoratif. Pastikan tidak ada `data-aos` tersisa. Hapus `style.css`, `scripts.js`, dan blok alias di `tokens.css`. Hapus `classList.toggle('dark', …)` di `theme.js` dan `class="dark"` di `<html>`.

- [ ] **Step 5: Terapkan reveal & hover yang aman untuk sentuh**

- Tambah `data-reveal` pada `.section__head`, `.timeline__item`, `.project-card`, `.stack-group`, `.contact-panel`.
- `[data-reveal]{opacity:0;transform:translateY(12px);transition:opacity var(--dur-base) var(--ease-out),transform var(--dur-base) var(--ease-out)}`; `[data-reveal].is-visible{opacity:1;transform:none}`; `@media (prefers-reduced-motion:reduce){[data-reveal]{opacity:1;transform:none}}`.
- Semua informasi yang sebelumnya hanya muncul saat hover harus terlihat default di `<768px`.
- Hapus `@keyframes` dekoratif yang tidak terpakai, `!important` yang tidak perlu, dan `--transition: all`.

- [ ] **Step 6: Tambah SEO & dokumen**

`robots.txt`:
```
User-agent: *
Allow: /
Sitemap: https://rubbykurniawan.dev/sitemap.xml
```

`sitemap.xml` dengan satu URL dan `lastmod` hari ini. `README.md` berisi: cara dev (`npm run dev`), test (`npm test`), regenerasi gambar (`npm run images`), struktur folder, dan catatan deploy (cache header `immutable` untuk `assets/`, HTML `max-age=0`).

- [ ] **Step 7: Jalankan seluruh suite**

Run:
```bash
npm run images
npx playwright test
```
Expected: **PASS semua** (layout, hero, theme, nav, perf, sections, projects, a11y). Jika ada kegagalan, perbaiki implementasi, bukan test.

- [ ] **Step 8: Ukur performa final**

Run:
```bash
npx playwright test tests/perf.spec.ts --reporter=list
du -sh assets/img assets/fonts
gzip -c assets/css/*.css | wc -c
```
Expected: kamus dibaca sebagai laporan; yang diuji adalah transfer gambar ≤ 3 MB (test) dan CSS ≤ 20 KB gzip. Catat angka `du -sh` untuk README.

Lighthouse (Chrome DevTools, mobile, clear cache) harus: Performance ≥ 90, Accessibility 100, Best Practices 100, SEO 100.

- [ ] **Step 9: QA manual lintas viewport**

Buka `http://localhost:8765` dan periksa 320×568, 390×844, 768×1024, 1024×768, 1280×720, 1440×900, 1920×1080:
- [ ] tidak ada horizontal scroll
- [ ] hero tidak terpotong/tertimpa
- [ ] drawer: buka, tutup (X/Esc/scrim), fokus kembali
- [ ] theme bertahan setelah reload dan mengikuti sistem saat pertama kali
- [ ] semua CTA mengarah ke tujuan nyata
- [ ] dialog proyek: buka, ganti gambar, tutup, fokus kembali
- [ ] keyboard-only menyelesaikan seluruh alur
- [ ] mode terang dan gelap sama-sama lolos kontras
- [ ] cetak halaman (Cmd/P) tidak memotong konten utama (opsional; tambah `@media print` bila perlu)

- [ ] **Step 10: Commit final**

```bash
git add -A
git commit -m "chore: finalisasi UI/UX, a11y, SEO, dan hapus kode lama"
```

---

## Self-Review (dijalankan sebelum handoff)

**1. Cakupan spec**
- F-01/F-02/F-03 hero clipping & mobile order → Task 4.
- F-04 bobot gambar → Task 5.
- F-05 kontras → Task 2 (+ axe di Task 8).
- F-06 tautan mati/URL GitHub → Task 1 test + Task 6/7 implementasi.
- F-07 favicon/meta/OG → Task 3.
- F-08 loader/opacity delay → Task 4 (hapus).
- F-09 drawer → Task 3.
- F-10 typing/CLS → Task 4.
- F-11 skill bar → Task 6.
- F-12 experience → Task 6.
- F-13 bahasa/typo → Task 3/6 (copy final) + QA.
- F-14/F-15/F-16/F-17/F-18/F-19 → Task 3, 7, 8.
- F-20 Google Form → Task 6.
- F-21…F-30 duplikasi/JS mati → Task 8.
- SEO/robots/sitemap → Task 3 + 8.

**2. Konsistensi nama**
- `data-theme-toggle`, `rk-theme`, `--color-*`, `.hero__*`, `[data-project-trigger]`, `#project-dialog`, `data-gallery-thumb`, `data-count-to` dipakai konsisten di test dan implementasi.
- `initTheme`, `initNav`, `initGallery`, `initReveal`, `initCounters`, `initCopyEmail`, `initYear` konsisten antara `main.js` dan task pemiliknya.

**3. Review Focus → test**
- Clipping 1280×720 → `tests/hero.spec.ts` + `tests/layout.spec.ts`.
- 390×844 above-the-fold → `tests/hero.spec.ts` ("nama di layar pertama mobile").
- Budget 4G → `tests/perf.spec.ts`.
- Keyboard/reduced motion → `tests/a11y.spec.ts` + `tests/projects.spec.ts`.
- Kredibilitas/tautan → `tests/content.spec.ts` + `tests/sections.spec.ts`.

**4. Proporsi**
- Rencana ini mendefinisikan nilai desain yang tidak bisa ditebak (token, ukuran, copy) dan menyerahkan isi implementasi ke eksekutor. Tidak ada transkrip CSS/JS penuh.
