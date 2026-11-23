import { initTheme } from './theme.js';
import { initNav } from './nav.js';

initTheme();
initNav();

// Perbarui tahun di footer (pindah ke motion.js di Task 8).
const yearEl = document.querySelector('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear().toString();
