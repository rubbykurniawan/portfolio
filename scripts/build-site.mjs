import { cp, mkdir } from 'node:fs/promises';

await mkdir('dist', { recursive: true });
const publicFiles = ['index.html', 'assets', 'image', 'cv.pdf', 'robots.txt', 'sitemap.xml'];
await Promise.all(publicFiles.map(path => cp(path, `dist/${path}`, { recursive: true })));
