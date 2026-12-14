const KEY = 'rk-theme';
const choices = new Set(['system', 'light', 'dark']);

function storedPreference() {
  try {
    const stored = localStorage.getItem(KEY);
    return choices.has(stored) ? stored : 'system';
  } catch {
    return 'system';
  }
}

export function initTheme() {
  const buttons = document.querySelectorAll('[data-theme-choice]');
  const themeColors = document.querySelectorAll('[data-theme-color]');
  let preference;

  function selectTheme(next) {
    preference = next;
    document.documentElement.dataset.theme = preference;
    for (const meta of themeColors) {
      const mode = meta.dataset.themeColor;
      meta.media = preference === 'system'
        ? `(prefers-color-scheme: ${mode})`
        : preference === mode ? 'all' : 'not all';
    }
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
}
