/**
 * Navigasi & drawer mobil — satu sumber kebenaran terpisah dari skrip lama.
 * Menangani: drawer, scrim, Esc, klik luar, focus trap, scroll spy, header scrolled.
 */

export function initNav() {
  const toggle = document.querySelector('.nav-toggle');
  const sheet = document.querySelector('.nav-sheet');
  const scrim = document.querySelector('.nav-scrim');
  const header = document.querySelector('.site-header');
  const actions = document.querySelector('.header-actions');
  const links = [...document.querySelectorAll('.nav__link')];
  if (!toggle || !sheet || !scrim || !header || !actions) return;

  const mobile = window.matchMedia('(max-width: 767px)');
  let open = false;

  function focusables() {
    return [...sheet.querySelectorAll('a'), ...actions.querySelectorAll('a, button')]
      .filter((element) => element.getClientRects().length > 0);
  }

  function setOpen(next, options = {}) {
    open = next;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    sheet.classList.toggle('is-open', open);
    scrim.hidden = !open;
    if (open) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      document.body.setAttribute('data-no-scroll', '');
      window.addEventListener('keydown', trapTab);
      links[0]?.focus();
    } else {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      document.body.removeAttribute('data-no-scroll');
      window.removeEventListener('keydown', trapTab);
      if (options.focus === 'toggle') toggle.focus();
    }
  }

  function trapTab(event) {
    const tabbables = focusables();
    if (!tabbables.length) return;
    const first = tabbables[0];
    const last = tabbables[tabbables.length - 1];
    if (event.key !== 'Tab') return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  toggle.addEventListener('click', () => {
    setOpen(!open, { focus: 'toggle' });
  });

  scrim.addEventListener('click', () => setOpen(false, { focus: 'toggle' }));

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && open) setOpen(false, { focus: 'toggle' });
  });

  document.addEventListener('click', (event) => {
    if (open && !sheet.contains(event.target) && !actions.contains(event.target)) {
      setOpen(false);
    }
  });

  links.forEach((link) => {
    link.addEventListener('click', () => {
      if (!open) return;
      setOpen(false);
      const section = document.getElementById(link.hash.slice(1));
      if (section) {
        section.tabIndex = -1;
        section.focus({ preventScroll: true });
      }
    });
  });

  mobile.addEventListener('change', () => {
    if (open && !mobile.matches) setOpen(false);
  });

  const sections = [...document.querySelectorAll('main > section[id]')];
  const contact = document.getElementById('contact');
  let spy;

  function updateLocation() {
    const viewport = document.documentElement;
    const readingLine = Math.max(header.offsetHeight + 24, window.innerHeight * 0.23);
    const atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= viewport.scrollHeight - 2;
    const section = atEnd && contact ? contact : sections.find((element) => {
      const { top, bottom } = element.getBoundingClientRect();
      return top <= readingLine && bottom > readingLine;
    });
    for (const link of links) {
      if (section && link.hash === `#${section.id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    header.classList.toggle('is-scrolled', window.scrollY > 4);
  }

  function observeSections() {
    spy?.disconnect();
    const line = Math.min(window.innerHeight - 1, Math.round(Math.max(header.offsetHeight + 24, window.innerHeight * 0.23)));
    spy = new IntersectionObserver(updateLocation, {
      rootMargin: `-${line}px 0px -${window.innerHeight - line - 1}px 0px`,
    });
    sections.forEach((section) => spy.observe(section));
    updateLocation();
  }

  window.addEventListener('scroll', updateLocation, { passive: true });
  window.addEventListener('resize', observeSections);
  observeSections();

  setOpen(false);
}
