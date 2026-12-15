export function initReveal() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-entering');
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('main > .section').forEach((section) => observer.observe(section));
}

export function initContactActions() {
  const status = document.getElementById('copy-status');
  const copy = document.getElementById('copy-email');
  let timer;

  function announce(message) {
    if (!status) return;
    status.textContent = message;
    clearTimeout(timer);
    timer = setTimeout(() => { status.textContent = ''; }, 3200);
  }

  copy?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copy.dataset.email);
      announce('Email address copied.');
    } catch {
      announce('Could not copy the address. Use Email me to contact Rubby.');
    }
  });
}

export function initYear() {
  const year = document.querySelector('#year');
  if (year) year.textContent = String(new Date().getFullYear());
}
