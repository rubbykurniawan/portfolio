import { initTheme } from './theme.js';
import { initNav } from './nav.js';

initTheme();
initNav();

// Perbarui tahun di footer (pindah ke motion.js di Task 8).
document.querySelector('#year')!.textContent = new Date().getFullYear().toString();
