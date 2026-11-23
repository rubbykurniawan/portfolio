#!/usr/bin/env node
/**
 * scripts/optimize-images.mjs — satu kali di lokal, hasil statis.
 *
 * Input:  profile-photo.jpg (root), image/*.png (legacy: asal proyek & galeri)
 * Output: assets/img/profile-{480,720,960}.{avif,webp,jpg}        (4:5, position top)
 *         assets/img/projects/{slug}-cover-{640,1024,1600}.{avif,webp,jpg}
 *         assets/img/projects/{slug}-{n}.{avif,webp}
 *
 * Avif quality 55, WebP 70, JPG 78, effort 5.
 * gallery — 640w, AVIF + WebP saja (tidak ada jpg untuk gallery).
 */
import path from 'node:path';
import { mkdir, readdir, stat } from 'node:fs/promises';
import sharp from 'sharp';

const cwd = process.cwd();
const out = (...p) => path.join(cwd, ...p);
const PROFILE_WIDTHS = [480, 720, 960];
const COVER_WIDTHS = [640, 1024, 1600];
const ASSETS = { avif: { quality: 55, effort: 5 }, webp: { quality: 70, effort: 5 }, jpg: { quality: 78, mozjpeg: true, effort: 5 } };

const PROJECTS = {
  'ara':        { core: 'ara-core.png',   gallery: ['ara-set-zone.png', 'ara-set-area.png'] },
  'stock-card': { core: 'KS-Product.png', gallery: ['KS-Warehouse.png'] },
  'pricing':    { core: 'pricing-core.png', gallery: ['pricing-history.png', 'pricing-approval.png'] },
  'bpm':        { core: 'bpm-schedule.png', gallery: ['bpm-ara.png', 'bpm-assign-bp.png'] },
};

async function emit(file, p) {
  await p.toFile(file);
  const st = await stat(file);
  console.log(file.replace(cwd, ''), `${st.size}B`);
}

async function profile() {
  for (const width of PROFILE_WIDTHS) {
    const height = Math.round((width * 5) / 4); // foto profil 4:5, posisi top (wajah)
    for (const ext of Object.keys(ASSETS)) {
      const p = sharp(out('profile-photo.jpg')).resize({ width, height, fit: 'cover', position: 'top' });
      if (ext === 'avif') p.avif(ASSETS.avif);
      if (ext === 'webp') p.webp(ASSETS.webp);
      if (ext === 'jpg') p.jpeg(ASSETS.jpg);
      await emit(out(`assets/img/profile-${width}.${ext}`), p);
    }
  }
}

async function covers(slug, core) {
  for (const width of COVER_WIDTHS) {
    const height = Math.round((width * 5) / 4);
    for (const ext of Object.keys(ASSETS)) {
      const p = sharp(out(`image/${core}`)).resize({ width, height, fit: 'cover' });
      if (ext === 'avif') p.avif(ASSETS.avif);
      if (ext === 'webp') p.webp(ASSETS.webp);
      if (ext === 'jpg') p.jpeg(ASSETS.jpg);
      await emit(out(`assets/img/projects/${slug}-cover-${width}.${ext}`), p);
    }
  }
}

async function gallery(slug, images) {
  for (const [idx, name] of images.entries()) {
    for (const ext of ['avif', 'webp']) {
      const p = sharp(out(`image/${name}`)).resize({ width: 640, fit: 'inside', withoutEnlargement: true });
      if (ext === 'avif') p.avif(ASSETS.avif);
      if (ext === 'webp') p.webp(ASSETS.webp);
      await emit(out(`assets/img/projects/${slug}-${idx + 2}.${ext}`), p);
    }
  }
}

await mkdir(out('assets/img/projects'), { recursive: true });
await profile();
await Promise.all(
  Object.entries(PROJECTS).flatMap(([slug, { core, gallery: g }]) => [
    covers(slug, core),
    gallery(slug, g),
  ]),
);

// sanity: tidak ada file kecil berantak
const all = [];
const walk = async (d) => {
  for (const e of await readdir(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) await walk(p);
    else all.push(p);
  }
};
await walk(out('assets/img'));
console.log('aset gambar total:', all.length);
