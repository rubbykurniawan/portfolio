const KEY = 'rk-theme';
const media = window.matchMedia('(prefers-color-scheme: dark)');
const choices = new Set(['system', 'light', 'dark']);

function storedPreference() {
  try {
    const stored = localStorage.getItem(KEY);
    return choices.has(stored) ? stored : 'system';
  } catch {
    return 'system';
  }
}

function apply(preference) {
  const root = document.documentElement;
  root.dataset.theme = preference;
  root.style.colorScheme = preference === 'system' ? 'light dark' : preference;
}

export function initTheme() {
  const buttons = document.querySelectorAll('[data-theme-choice]');
  let preference;

  function selectTheme(next) {
    preference = next;
    apply(preference);
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.themeChoice === preference));
    }
  }

  selectTheme(storedPreference());

  for (const button of buttons) {
    button.addEventListener('click', () => {
      selectTheme(button.dataset.themeChoice);
      try {
        if (preference === 'system') localStorage.removeItem(KEY);
        else localStorage.setItem(KEY, preference);
      } catch {
        // Theme selection still applies when browser storage is unavailable.
      }
    });
  }

  media.addEventListener('change', () => {
    if (preference === 'system') apply('system');
  });
}
