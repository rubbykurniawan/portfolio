/**
 * gallery.js — dialog studi kasus per proyek + galeri foto.
 * Satu dialog universal: trigger clone template, showModal, close di Esc,
 * fokus kembali ke trigger, ganti gambar utama dari thumb.
 */
export function initGallery() {
  const dialog = document.querySelector('#project-dialog');
  if (!dialog) return;

  const content = dialog.querySelector('.dialog__content');
  const inventory = document.getElementById('inventory-transaction-engine');
  const inventoryHash = inventory ? `#${inventory.id}` : null;
  const mainImg = () => dialog.querySelector('.dialog__figure img');
  let lastTrigger = null;
  let returnHash = null;

  const openProject = (trigger) => {
    const slug = trigger.dataset.projectTrigger;
    const tpl = document.querySelector(`#tpl-project-${slug}`);
    if (!tpl || !content) return;
    lastTrigger = trigger;
    content.replaceChildren(tpl.content.cloneNode(true));
    const img = mainImg();
    const firstThumb = content.querySelector('[data-gallery-thumb]');
    if (img && firstThumb) {
      img.src = firstThumb.getAttribute('data-src') ?? '';
      img.alt = firstThumb.getAttribute('data-alt') ?? '';
    }
    if (!dialog.open) dialog.showModal();
  };

  function syncInventoryLink() {
    if (inventory && location.hash === inventoryHash && !dialog.open) {
      returnHash = '#projects';
      inventory.scrollIntoView({ block: 'start', behavior: 'instant' });
      openProject(inventory);
    } else if (dialog.open && returnHash !== null && location.hash !== inventoryHash) {
      returnHash = null;
      lastTrigger = null;
      dialog.close();
    }
  }

  dialog.addEventListener('close', () => {
    if (returnHash !== null && location.hash === inventoryHash) {
      history.replaceState(history.state, '', location.pathname + location.search + returnHash);
    }
    returnHash = null;
    lastTrigger?.focus({ preventScroll: true });
  });

  dialog.addEventListener('click', async (event) => {
    if (!event.target.closest('[data-copy-case-study]')) return;
    const status = content.querySelector('[data-share-status]');
    try {
      await navigator.clipboard.writeText(location.href);
      status.textContent = 'Case study link copied.';
    } catch {
      status.textContent = 'Copy the link from your browser’s address bar.';
    }
  });

  window.addEventListener('hashchange', syncInventoryLink);

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-project-trigger]');
    if (trigger) {
      event.preventDefault();
      if (trigger === inventory && location.hash !== inventoryHash) {
        returnHash = location.hash;
        history.replaceState(history.state, '', inventoryHash);
      }
      openProject(trigger);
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

  syncInventoryLink();
}
