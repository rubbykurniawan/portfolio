const KEY = 'rk-theme';
const media = window.matchMedia('(prefers-color-scheme: dark)');

function apply(theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(theme === 'dark'));
    btn.setAttribute(
      'aria-label',
      theme === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap',
    );
    const icon = btn.querySelector('svg[data-icon]');
    if (icon) icon.dataset.icon = theme === 'dark' ? 'moon' : 'sun';
  });
}

export function initTheme() {
  const stored = localStorage.getItem(KEY);
  apply(
    stored === 'light' || stored === 'dark'
      ? stored
      : media.matches
        ? 'dark'
        : 'light',
  );

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem(KEY, next);
      apply(next);
    });
  });

  media.addEventListener('change', (event) => {
    if (!localStorage.getItem(KEY)) {
      apply(event.matches ? 'dark' : 'light');
    }
  });
}
