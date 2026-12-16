import { initTheme } from './theme.js';
import { initNav } from './nav.js';
import { initGallery } from './gallery.js';
import { initExperienceDisclosures, initExperienceDurations } from './experience.js';
import { initContactActions, initReveal, initYear } from './motion.js';

initTheme();
initNav();
initGallery();
initExperienceDurations();
initExperienceDisclosures();
initReveal();
initContactActions();
initYear();

const cvSummary = document.getElementById('cv-summary');
let cvTrigger;
for (const button of document.querySelectorAll('[data-open-cv]')) {
  button.addEventListener('click', () => {
    cvTrigger = button;
    cvSummary.showModal();
  });
}
cvSummary?.addEventListener('close', () => cvTrigger?.focus());
