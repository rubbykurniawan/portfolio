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

  for (const link of document.querySelectorAll('[data-cv-placeholder]')) {
    link.addEventListener('click', async (event) => {
      event.preventDefault();
      try {
        const response = await fetch(link.href, { method: 'HEAD' });
        if (response.ok && response.headers.get('content-type')?.includes('application/pdf')) {
          const download = document.createElement('a');
          download.href = link.href;
          download.download = 'Rubby-Kurniawan-CV.pdf';
          download.click();
          return;
        }
      } catch {
        // The portfolio still offers a direct contact path when the PDF is unavailable.
      }
      announce('CV download is not available yet. Email Rubby to request a copy.');
    });
  }
}

export function initYear() {
  const year = document.querySelector('#year');
  if (year) year.textContent = String(new Date().getFullYear());
}
