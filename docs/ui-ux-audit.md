# Audit UI/UX & Arah Desain — Portfolio Rubby Kurniawan

**Tanggal:** 23 November 2026
**Cakupan:** `index.html`, `style.css`, `scripts.js`, aset gambar
**Tujuan:** menemukan hambatan nyata (bukan selera), lalu menetapkan arah desain dan prioritas perbaikan yang terukur.
**Dokumen ini adalah spec** untuk rencana implementasi di `docs/superpowers/plans/2026-11-23-portfolio-uiux-revamp.md`.

---

## 1. Ringkasan Eksekutif

Portfolio ini sudah punya bahan yang kuat: pengalaman 5 tahun, 4 studi kasus backend yang relevan, screenshot produk nyata, dan identitas visual yang berani. Masalahnya bukan "kurang efek", tetapi **efek yang menutupi konten** dan **layout yang pecah di ukuran layar umum**.

Tiga temuan yang paling merugikan:

1. **Hero terpotong di laptop dan tablet.** Pada 1280×720 konten hero setinggi 845px dipaksa masuk ke section 720px dengan `overflow: hidden` → foto profil terpotong di atas, CTA tertutup tombol "Scroll to Explore".
2. **Di mobile, nama dan role tidak terlihat di layar pertama.** Hero setinggi 1.759px; pengunjung hanya melihat foto dan 3 kartu statistik. Perekrut harus scroll ±1 layar sebelum tahu siapa pemilik situs ini.
3. **Bobot halaman ±17 MB** (foto profil 6,3 MB berukuran 3376×6000, 11 screenshot 3360px ditampilkan di kartu ±330px, tanpa lazy-load).

Ditambah kontras teks yang gagal WCAG (2,3–3,5:1), tautan mati (`href="#"`), URL GitHub yang salah, dan ketiadaan favicon/meta sosial. Kesan yang muncul: **"template portofolio yang ramai"**, bukan **"senior backend engineer yang teliti"**.

**Skor audit keseluruhan: 3,6/10.**

| Area | Skor | Catatan singkat |
|---|---|---|
| First impression | 5/10 | Berani, tapi langsung terlihat cacat potongan layout |
| Hierarki visual | 4/10 | Semua elemen berebut perhatian: ring, partikel, shimmer, gradient |
| Tipografi | 3/10 | Font sistem, tanpa skala, heading uppercase 32px |
| Warna & kontras | 3/10 | Gradient indigo→pink gagal AA untuk teks |
| Konsistensi | 3/10 | 9 definisi `.contact-grid`, 5 definisi foto profil, 3 `#home` |
| Responsif | 3/10 | Terpotong di 3 dari 4 viewport yang diuji |
| Aksesibilitas | 2/10 | Tanpa focus style, tanpa `aria`, lightbox bukan dialog, animasi tanpa `prefers-reduced-motion` |
| Performa | 2/10 | ±17 MB aset, LCP sengaja ditunda 1,2 detik, CLS 0,189 |
| Kredibilitas konten | 4/10 | Screenshot bagus, tapi tanpa perusahaan/tanggal, skill bar 80% semua |
| Maintainability | 3/10 | CSS 2.792 baris dengan duplikasi masif, 103 baris JS mati |

---

## 2. Metode & Bukti

- **Baca kode penuh:** 712 baris HTML, 2.792 baris CSS, 631 baris JS.
- **Render nyata** dengan Chromium (Playwright), viewport 390×844, 834×1112, 1280×720, 1366×768, 1440×900.
- **Pengukuran runtime:** LCP, CLS, jumlah request, ukuran transfer, computed styles, urutan tab, status drawer.
- **Kontras dihitung** dari nilai hex aktual (WCAG 2.x relative luminance).
- **Screenshot bukti** tersimpan di `docs/audit/`.

Angka kunci:

| Metrik | Hasil | Target |
|---|---|---|
| Tinggi konten hero @1280×720 | 845px di dalam 720px | tidak terpotong |
| Posisi hero @1280×720 | `top: -38px`, `bottom: 806px` | 0 ≤ top, bottom ≤ vh |
| Tinggi hero @834×1112 | konten 1.258px, terpotong `-49/+1209` | tidak terpotong |
| Tinggi hero @390×844 | 1.759px, nama mulai ±850px | nama < 480px |
| LCP (localhost) | 1,82–1,89 dtk, elemen `H1.gradient-text` | < 2,5 dtk; tanpa delay buatan |
| CLS | **0,189** | < 0,05 |
| Aset total | **17,0 MB** gambar | < 2,5 MB |
| Foto profil | 6,31 MB, 3376×6000, tampil 288px | ≤ 150 KB |
| Screenshot proyek | 0,5–2,1 MB, 3360px, tampil ±330px | ≤ 120 KB/cover |
| Request pihak ketiga | Font Awesome 6.4.0 + AOS 2.3.4 | 0 (self-host/sprite) |
| Console error | `favicon.ico` 404 | 0 |

### Bukti visual

| Desktop 1280×720 — hero terpotong | Mobile 390×844 — hanya foto & statistik |
|---|---|
| ![Hero terpotong di desktop](audit/audit-desktop-1280.png) | ![Layar pertama mobile hanya foto dan statistik](audit/audit-mobile-home.png) |

| Drawer mobile tanpa tombol tutup | Mode terang, clipping sama |
|---|---|
| ![Drawer mobile menutupi tombol menu](audit/audit-mobile-menu.png) | ![Mode terang dengan hero terpotong](audit/audit-light-home.png) |

---

## 3. Temuan Detail

Severity: **P0** = merusak pengalaman/kredibilitas sekarang, **P1** = menghambat konversi & aksesibilitas, **P2** = kualitas & maintainability, **P3** = polish.

### 3.1 P0 — Harus diperbaiki lebih dulu

| ID | Temuan | Bukti | Dampak |
|---|---|---|---|
| F-01 | Hero terpotong di laptop/tablet | `#home` `height:100vh` + `overflow:hidden`; konten 845px @720, 1.258px @1112 | Foto terpotong, CTA tidak bisa diklik, kesan amatir |
| F-02 | Tombol "Scroll to Explore" menimpa CTA | pill absolute di `bottom:1rem`, CTA berakhir di y≈702 | Dua CTA bertumpuk; klik salah sasaran |
| F-03 | Mobile: identitas tidak di atas fold | foto 200–300px + 3 kartu statistik vertikal + social; nama di y≈850 | Perekrut tidak tahu ini siapa dalam 5 detik |
| F-04 | Bobot gambar ekstrem | 17 MB; foto 3376×6000; tidak ada `srcset`, `width/height`, `loading="lazy"` | LCP buruk di 4G, kuota mobile terbuang |
| F-05 | Kontras gagal WCAG AA | `#4f46e5` pada `#111827` = **2,82**; pada `#1f2937` = **2,33**; `#ec4899` pada putih = **3,38**; putih pada `#ec4899` = **3,53** | Judul proyek, ikon sosial, tag, tombol sulit dibaca |
| F-06 | Tautan mati & URL salah | 4 tombol "Show" `href="#"`; hero & footer GitHub → `https://github.com/` (bukan profil); kontak → profil | Kredibilitas turun, klik tidak menghasilkan apa pun |
| F-07 | Tidak ada favicon/meta sosial | `favicon.ico` 404; tanpa `description`, OG, Twitter card, canonical | Tab generik, share WhatsApp/LinkedIn tanpa preview |
| F-08 | Loading screen menunda konten | `load + 1500ms`, lalu hero `opacity:0` sampai 1200ms | LCP tertunda ±1,2–1,5 dtk tanpa manfaat |
| F-09 | Drawer mobile tidak bisa ditutup dengan jelas | tombol hamburger (z 1000) tertutup drawer (z 1001); tanpa scrim; body tetap scroll | Pengguna terjebak; menutup hanya dengan tap area 78px |

### 3.2 P1 — Pengalaman & aksesibilitas

| ID | Temuan | Bukti | Dampak |
|---|---|---|---|
| F-10 | Deskripsi hero diketik ulang tiap load | 200 karakter, ±2–3 dtk, kotak kosong 150–200px | Konten utama "menunggu"; CLS 0,189; tidak terbaca crawler |
| F-11 | Skill bar 80% untuk 8 teknologi | HTML `data-width="80"` berulang | Terlihat palsu; tidak informatif bagi perekrut |
| F-12 | Experience tanpa perusahaan, tanggal, lokasi | "5 Tahun \| Product-Based Company" | Tidak bisa diverifikasi; tidak lolos skrining |
| F-13 | Bahasa campur | `lang="id"`, nav Inggris, isi Indonesia, typo "Markrting", "Hpp", "Development sebuah modul" | Kesan tidak teliti |
| F-14 | Lightbox bukan dialog | `div`, tanpa `role="dialog"`, `aria-modal`, focus trap, focus return | Keyboard/screen reader tidak aman |
| F-15 | Kartu gambar hanya `<div onclick>` | 11 handler inline; tidak bisa di-Tab/Enter | Galeri tidak dapat diakses keyboard |
| F-16 | Drawer tanpa `aria-expanded`/`aria-controls`, tanpa scroll lock | `aria-expanded` = null | Screen reader tidak tahu status menu |
| F-17 | Tidak ada focus style kustom | 0 aturan `:focus`/`:focus-visible`; FAB `opacity:0` tetap masuk urutan Tab | Fokus tak terlihat / fokus ke elemen tak terlihat |
| F-18 | Semua animasi jalan tanpa `prefers-reduced-motion` | 0 kemunculan di CSS | Pusing/mual bagi pengguna sensitif gerak |
| F-19 | Info penting hanya muncul saat hover | stack gambar menyebar saat hover; tooltip sosial | Di layar sentuh, 2 dari 3 gambar tertutup |
| F-20 | Google Form iframe 800–1000px | pihak ketiga, tema terang di dark mode | Bagian terasa asing, lambat, boros scroll |

### 3.3 P2 — Kualitas layout & kode

| ID | Temuan | Bukti |
|---|---|---|
| F-21 | Duplikasi CSS masif | `.contact-grid` 9×, `.profile-pic-container` 5×, `#home` 3×, `.home-content-wrapper` 4×, `.cta-btn` 4×; 15 media query untuk 3 breakpoint |
| F-22 | Dua definisi `typeDescription` | Fungsi kedua menimpa yang pertama; 103 baris komentar mati |
| F-23 | 5 scroll listener + `offsetTop` di handler | Layout thrash tiap scroll; scroll spy menghitung ulang semua section |
| F-24 | Section `min-height:100vh` semua | Education (1 item) menyisakan ±500px kosong |
| F-25 | `overflow-x:hidden` di body | Menyembunyikan gejala layout, bukan memperbaiki |
| F-26 | Footer © 2025 | Sekarang 2026 |
| F-27 | Dua gambar tidak dipakai | `ara-ed.png`, `approval-pricing.png` (0,5 MB) |
| F-28 | Ikon & animasi via CDN | 2 stylesheet + 1 script render-blocking, tanpa SRI |
| F-29 | Tanpa `<main>`, `<header>`, skip link | Struktur landmark tidak lengkap |
| F-30 | `--transition: all 0.3s` | Animasi properti layout, memicu paint berlebih |
| F-31 | Deskripsi proyek "Pricing" tidak cocok dengan judul/screenshot | Teks menjelaskan API Gateway + JWT + rate limiting, screenshot berisi tabel pricing & approval | Pembaca kehilangan kepercayaan pada detail |

### 3.4 P3 — Polish

- Gravitasi visual berlebih: ring berdenyut, 5 partikel, 4 code snippet melayang, shimmer, gradient di hampir semua elemen.
- `h2` uppercase 32px dengan garis 60% — terlalu kecil dan tidak konsisten dengan nama 64px.
- Font sistem (`Segoe UI`) → tampilan berbeda di macOS/Windows.
- Tidak ada mode cetak (padahal isi portofolio = CV).
- Tidak ada `theme-color`, `color-scheme`, JSON-LD `Person`, `robots.txt`, `sitemap.xml`.
- Statistik "20+ project" vs 4 studi kasus; perlu kalibrasi klaim.

---

## 4. Arah Desain yang Diusulkan

### 4.1 Konsep: *Quiet Confidence*

Bukan menambah efek, tetapi **mengurangi** hingga tersisa satu bahasa visual yang konsisten: kanvas gelap tenang, tipografi presisi, satu aksen, dan bukti kerja (studi kasus) sebagai bintang. Efek dekoratif maksimal satu (grid/noise halus). Ini sinyal yang benar untuk senior engineer: tenang, terstruktur, dapat dipercaya.

**Yang dihapus:** loading screen, partikel, code snippet melayang, ring berdenyut, shimmer, gradient text, skill bar persentase, scroll pill, 3 kartu statistik sebagai kartu.
**Yang dipertahankan:** foto asli, screenshot produk, struktur section, dark mode, aksen indigo, badge "Available" (dipindah ke eyebrow).

### 4.2 Design tokens (nilai final)

```css
:root[data-theme="dark"] {
  --color-bg: #0B0F14;
  --color-surface: #111721;
  --color-surface-2: #161D29;
  --color-border: #232C3B;
  --color-text: #E6EAF2;
  --color-muted: #A3AEC2;
  --color-accent: #8B9BFF;        /* 7,53:1 di bg */
  --color-accent-strong: #A5B4FC;
  --color-on-accent: #0B0F14;     /* 7,53:1 di accent */
  --color-success: #34D399;
}
:root[data-theme="light"] {
  --color-bg: #FAFAF9;
  --color-surface: #FFFFFF;
  --color-surface-2: #F4F4F5;
  --color-border: #E4E4E7;
  --color-text: #16181D;
  --color-muted: #565E6B;         /* 6,54:1 di putih */
  --color-accent: #4338CA;        /* 7,90:1 di putih */
  --color-accent-strong: #3730A3;
  --color-on-accent: #FFFFFF;
  --color-success: #047857;
}
```

- **Tipografi:** *Plus Jakarta Sans* (variable, self-host, subset latin) untuk UI; *JetBrains Mono* untuk eyebrow, label, metrik. Dua file woff2, total ≤ 150 KB.
- **Skala:** 12 / 14 / 16 / 18 / 20 / 24 / 30 / 38 / 48 / 60.
  - `h1`: `clamp(2.5rem, 1.1rem + 5.6vw, 4.25rem)`, `line-height: 1.05`, `letter-spacing: -0.02em`
  - `h2`: `clamp(1.75rem, 1.2rem + 2vw, 2.5rem)`, **sentence case**, tanpa garis dekoratif
  - Body: 16px/1.65, lebar baca maks 68ch
- **Spacing:** basis 4px; skala 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- **Radius:** 8 (kontrol), 12 (kartu), 999 (pill).
- **Elevation:** border 1px lebih dulu; satu token shadow `0 24px 48px -24px rgba(0,0,0,.55)`.
- **Grid:** container 1120px, gutter 24 (mobile) / 32 (desktop), 12 kolom.
- **Breakpoint (mobile-first, min-width):** 480, 768, 1024, 1280.
- **Motion:** mikro 150ms `ease-out`, reveal 300ms; hanya `transform`/`opacity`; tidak ada animasi infinitif dekoratif. `prefers-reduced-motion: reduce` → semua 0.

### 4.3 Hero (spesifikasi)

```
≥1024px                                 <1024px (mobile/tablet)
┌───────────────────────────────┐       ┌───────────────────┐
│ ● Available · Backend Engineer│       │ ● Available       │
│ Rubby Kurniawan               │       │ Rubby Kurniawan   │
│ Golang & Ruby on Rails        │       │ Golang & Rails    │
│ 5 tahun membangun sistem ...  │       │ 5 tahun ...       │
│ [Email saya] [Lihat proyek]   │       │ [Email saya]      │
│                               │  foto │ [Lihat proyek]    │
│                               │ 4:5   │  foto (di bawah)  │
├───────────────────────────────┤       ├───────────────────┤
│ 5+ tahun · 20+ rilis · 4 kasus│       │ 5+ · 20+ · 4      │
└───────────────────────────────┘       └───────────────────┘
```

- Teks lebih dulu di DOM (LCP = `h1`, tanpa opacity delay), foto setelahnya.
- `min-height: clamp(640px, 92svh, 900px)`, **tanpa** `height:100vh`, **tanpa** `overflow:hidden`.
- Foto: `aspect-ratio: 4/5`, radius 24px, border 1px, maks 380px, `fetchpriority="high"` + `srcset`.
- Statistik: satu baris `dl` dengan angka mono; bukan 3 kartu bersaing.
- Mobile: `h1` harus muncul < 480px dari atas; tidak ada elemen absolut di atas CTA.

### 4.4 Navigasi

- Header sticky 64px (mobile 56px), blur hanya setelah scroll > 8px.
- Item: **Beranda, Pengalaman, Pendidikan, Teknologi, Proyek, Kontak** + toggle tema. "Feedback" dihapus (bukan kebutuhan perekrut).
- Scroll spy pakai `IntersectionObserver` (`rootMargin: -45% 0px -50%`), `aria-current="location"`.
- Drawer mobile: sheet kanan + **scrim**, tombol tutup 44px, `aria-expanded`, `aria-controls`, focus trap, `Esc`, scroll lock (`html { overflow:hidden }`), `overscroll-behavior: contain`.
- Skip link "Lompat ke konten" muncul saat fokus.

### 4.5 Section

- Ritme: padding vertikal 72/96/120; tidak ada `min-height:100vh`.
- Kepala section: eyebrow mono + `h2` sentence case + lead maks 60ch. Tanpa garis bawah dekoratif.
- **Experience:** rail timeline, periode di kiri (desktop) / di atas (mobile), tiap entri: perusahaan · role · 3 bullet hasil terukur.
- **Tech Stack:** 4 grup (Bahasa, Framework, Data, Infra & Tools) berisi logo + label. Tanpa persentase.
- **Projects:** kartu 16:10, crop yang terbaca (bukan dashboard penuh), eyebrow tahun/peran, ringkasan 2 baris, 3 tag, "Baca studi kasus →" membuka `<dialog>`.
- **Case study dialog:** konteks → masalah → pendekatan/peran → hasil terukur → stack + galeri thumbnail (tombol, bukan hover).
- **Contact:** satu panel lebar: email sebagai CTA utama + tombol "Salin email", lalu LinkedIn/GitHub/Instagram sebagai tautan sekunder.
- **Feedback:** dihapus. Diganti CTA "Ada peran yang cocok? Kirim email" — satu tujuan, nol friksi.
- **Footer:** 1 baris identitas, tautan sosial, tahun dinamis, "Dibangun dengan HTML/CSS/JS".

---

## 5. Strategi Konten

Portofolio ini bersaing untuk peran **Senior Backend Engineer**, bukan "programmer yang bisa banyak hal". Karena itu:

1. **Hero = proposisi nilai, bukan sapaan.** "Senior Backend Engineer — Golang & Ruby on Rails. 5 tahun membangun sistem logistik, pricing, dan inventory yang dipakai harian."
2. **Setiap studi kasus pakai formula:** Konteks → Masalah → Peran & pendekatan → Hasil (angka) → Stack. Contoh hasil: "memotong waktu recalculate HPP dari X ke Y", "menangani N transaksi/hari", "menurunkan error rate Z%".
3. **Experience harus bisa diverifikasi:** perusahaan (atau "product-based company, NDA"), kota, periode bulan-tahun, role.
4. **Hapus klaim yang melemahkan:** skill bar 80% untuk 8 teknologi, "20+ projects" tanpa bukti. Ganti dengan 4 studi kasus mendalam + angka agregat yang masuk akal.
5. **Satu bahasa.** Rekomendasi: Bahasa Indonesia untuk narasi, istilah teknis Inggris. Nav diterjemahkan. Semua copy melewati proofread (typo "Markrting", "Hpp").
6. **Screenshot = bukti, bukan dekorasi.** Crop ke area yang bisa dibaca (tabel, peta rute, form pricing), beri bingkai browser, dan sertakan caption satu kalimat.
7. **CTA utama jelas:** "Email saya" (mailto) + "Unduh CV" (PDF 1 halaman). Perekrut tidak perlu menebak.
8. **Halaman tetap satu** agar cepat; detail proyek lewat dialog, bukan halaman baru.

---

## 6. Matriks Responsif (acceptance)

| Viewport | Yang wajib benar |
|---|---|
| 320×568 | tidak ada horizontal scroll; tombol ≥ 44px; `h1` tidak terpotong |
| 390×844 | nama + role + 1 CTA terlihat tanpa scroll; drawer bisa ditutup dengan tombol & Esc |
| 768×1024 | hero tidak terpotong; grid proyek 1 kolom; timeline rapi |
| 834×1112 | tidak ada clipping; foto tidak mendominasi layar pertama |
| 1024×768 | hero 2 kolom mulai aktif; nav penuh |
| 1280×720 | **tidak ada clipping/overlap** (regresi utama saat ini) |
| 1366×768 | idem; section berikutnya mengintip (affordance scroll) |
| 1440×900 | konten maks 1120px, tidak melebar |
| 1920×1080 | idem; tidak ada elemen melayang menutupi konten |

---

## 7. Budget Performa & Metrik Sukses

| Metrik | Target |
|---|---|
| Lighthouse mobile | Performance ≥ 90, Accessibility 100, Best Practices 100, SEO 100 |
| LCP (4G, Moto G4) | ≤ 2,0 dtk |
| CLS | ≤ 0,05 |
| INP | ≤ 200 ms |
| CSS | ≤ 20 KB gzip, 0 stylesheet pihak ketiga |
| JS | ≤ 15 KB gzip, 0 framework, 0 AOS |
| Font | ≤ 2 file, ≤ 150 KB total |
| Gambar first load | ≤ 1,2 MB; total halaman ≤ 2,5 MB |
| Request pihak ketiga | 0 |
| Axe (serious/critical) | 0 |
| Tautan mati | 0 |
| Waktu ke kontak | ≤ 1 klik dari mana pun |

---

## 8. Prioritisasi

**Dampak vs usaha**

| | Usaha rendah | Usaha sedang/tinggi |
|---|---|---|
| **Dampak tinggi** | Hapus loader & delay opacity; perbaiki `#home` (height/overflow); urutkan ulang hero mobile; hapus scroll pill; ganti token kontras; perbaiki URL GitHub/tahun/typo; tambah favicon + meta | Design system + rebuild nav/hero; pipeline gambar; studi kasus + dialog; hapus Google Form |
| **Dampak rendah** | Hapus 2 gambar tak terpakai; `loading="lazy"`; `passive` listener | Refactor CSS 2.792 baris; ganti AOS; sprite ikon; JSON-LD/print |

**Fase**

1. **Fase 0 — Stop the bleeding (1–2 hari):** F-01…F-09 quick wins. Situs langsung tidak memalukan.
2. **Fase 1 — Foundation (3–5 hari):** token, tipografi, shell semantik, nav, hero baru, gambar teroptimasi.
3. **Fase 2 — Experience (4–6 hari):** experience/stack/contact, studi kasus + dialog, hapus feedback.
4. **Fase 3 — Polish & QA (2–3 hari):** motion, a11y, SEO, QA matrix, hapus kode mati.

Rencana task-by-task ada di `docs/superpowers/plans/2026-11-23-portfolio-uiux-revamp.md`.

---

## 9. Keputusan yang Perlu Dikonfirmasi

1. **Bahasa utama:** Indonesia (rekomendasi, sesuai audiens lokal) atau Inggris (jangkauan internasional)?
2. **Nama perusahaan:** boleh disebut, atau tetap "product-based company (NDA)"?
3. **Angka hasil:** apakah ada metrik nyata (volume transaksi, pengurangan waktu proses, jumlah user) yang boleh dipublikasikan?
4. **CV:** apakah ada PDF CV terbaru untuk CTA "Unduh CV"?
5. **Form feedback:** dihapus (rekomendasi) atau tetap dipertahankan di halaman terpisah?
6. **Domain/hosting:** GitHub Pages, Vercel, Netlify? Menentukan cara menangani redirect & cache header.
