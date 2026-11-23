/**
 * gallery.js — dialog studi kasus per proyek + galeri foto.
 * Satu dialog universal: trigger clone template, showModal, close di Esc,
 * fokus kembali ke trigger, ganti gambar utama dari thumb.
 */
export function initGallery() {
  const dialog = document.querySelector('#project-dialog');
  if (!dialog) return;

  const content = dialog.querySelector('.dialog__content');
  const closeBtn = dialog.querySelector('[data-dialog-close]');
  const mainImg = () => dialog.querySelector('.dialog__figure img');
  let lastTrigger = null;

  const openProject = (slug) => {
    const tpl = document.querySelector(`#tpl-project-${slug}`);
    if (!tpl || !content) return;
    lastTrigger = document.querySelector(`[data-project-trigger="${slug}"]`);
    content.replaceChildren(tpl.content.cloneNode(true));
    const img = mainImg();
    const firstThumb = content.querySelector('[data-gallery-thumb]');
    if (img && firstThumb) {
      img.src = firstThumb.getAttribute('data-src') ?? '';
      img.alt = firstThumb.getAttribute('data-alt') ?? '';
    }
    dialog.showModal();
  };

  dialog.addEventListener('close', () => lastTrigger?.focus());

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-project-trigger]');
    if (trigger) {
      event.preventDefault();
      openProject(trigger.getAttribute('data-project-trigger'));
      return;
    }
    if (dialog.open && event.target === dialog) {
      dialog.close();
      return;
    }
  });

  document.addEventListener('click', (event) => {
    if (!event.target.closest('[data-dialog-close]')) return;
    dialog.close();
  });

  document.addEventListener('click', (event) => {
    const thumb = event.target.closest('[data-gallery-thumb]');
    const img = mainImg();
    if (!img || !thumb) return;
    img.src = thumb.getAttribute('data-src');
    img.alt = thumb.getAttribute('data-alt') ?? '';
    dialog.querySelectorAll('[data-gallery-thumb]').forEach((el) => {
      el.setAttribute('aria-current', el === thumb ? 'true' : 'false');
    });
  });

  void closeBtn;
}
