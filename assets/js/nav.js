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
    return [...links, ...actions.querySelectorAll('button')];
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
      if (open) setOpen(false);
    });
  });

  mobile.addEventListener('change', () => {
    if (open && !mobile.matches) setOpen(false);
  });

  /* Scroll spy: satu IntersectionObserver. */
  const sections = document.querySelectorAll('main > section[id]');
  const visibleSections = new Set();

  const spy = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          visibleSections.add(entry.target);
        } else {
          visibleSections.delete(entry.target);
        }
      }
      const current = Array.from(sections).findLast((section) => visibleSections.has(section));
      links.forEach((link) => {
        if (current && link.hash === `#${current.id}`) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  sections.forEach((s) => spy.observe(s));

  /* Header scrolled styling. */
  window.addEventListener(
    'scroll',
    () => {
      header.classList.toggle('is-scrolled', document.documentElement.scrollTop > 50);
    },
    { passive: true },
  );

  setOpen(false);
}
