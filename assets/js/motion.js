/**
 * motion.js — gerak ringan yang tetap aman untuk aksesibilitas.
 * initReveal   : fade-in saat elemen masuk viewport (IntersectionObserver).
 * initCounters : menghitung statistik hero.
 * initCopyEmail: menyalin alamat email ke clipboard.
 * initYear     : mengisi tahun berjalan di footer.
 */

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)');

export function initReveal() {
  const targets = [...document.querySelectorAll('[data-reveal]')];
  if (!targets.length) return;

  const showAll = () => targets.forEach((el) => el.classList.add('is-visible'));

  if (REDUCED.matches || !('IntersectionObserver' in window)) {
    showAll();
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.05, rootMargin: '0px 0px -5% 0px' },
  );

  const isInViewport = (el) => {
    const r = el.getBoundingClientRect();
    return (
      r.top < window.innerHeight - 100 &&
      r.bottom > 100 &&
      r.left < window.innerWidth &&
      r.right > 0
    );
  };

  targets.forEach((el) => {
    if (isInViewport(el)) {
      el.classList.add('is-visible');
    } else {
      observer.observe(el);
    }
  });
}

export function initCounters() {
  const counters = [...document.querySelectorAll('[data-count-to]')];
  if (!counters.length) return;

  const render = (el, value) => {
    const suffix = el.dataset.suffix ?? '';
    el.textContent = `${value}${suffix}`;
  };

  if (REDUCED.matches) {
    counters.forEach((el) => render(el, Number(el.dataset.countTo)));
    return;
  }

  const animate = (el) => {
    const target = Number(el.dataset.countTo);
    if (!Number.isFinite(target)) return;
    const duration = 900;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      render(el, Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
      else render(el, target);
    };

    requestAnimationFrame(tick);
  };

  if (!('IntersectionObserver' in window)) {
    counters.forEach((el) => render(el, Number(el.dataset.countTo)));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        animate(entry.target);
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.5 },
  );

  counters.forEach((el) => observer.observe(el));
}

export function initCopyEmail() {
  const button = document.querySelector('#copy-email');
  const status = document.querySelector('#copy-status');
  if (!button) return;

  let timer = 0;

  const announce = (message) => {
    button.textContent = message;
    if (status) status.textContent = message;
  };

  button.addEventListener('click', async () => {
    const email = button.dataset.email;
    if (!email) return;

    try {
      await navigator.clipboard.writeText(email);
      announce('Tersalin');
    } catch {
      announce('Gagal menyalin');
    }

    window.clearTimeout(timer);
    timer = window.setTimeout(() => announce('Salin email'), 2000);
  });
}

export function initYear() {
  const year = document.querySelector('#year');
  if (year) year.textContent = String(new Date().getFullYear());
}
