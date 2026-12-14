const KEY = 'rk-theme';
const choices = ['light', 'dark', 'system'];
const names = { light: 'Light', dark: 'Dark', system: 'System' };

function storedPreference() {
  try {
    const stored = localStorage.getItem(KEY);
    return choices.includes(stored) ? stored : 'system';
  } catch {
    return 'system';
  }
}

export function initTheme() {
  const button = document.querySelector('[data-theme-cycle]');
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
    if (button) {
      const nextMode = choices[(choices.indexOf(preference) + 1) % choices.length];
      const label = `Theme: ${names[preference]}. Switch to ${names[nextMode]}.`;
      button.setAttribute('aria-label', label);
      button.title = label;
    }
  }

  selectTheme(storedPreference());

  button?.addEventListener('click', () => {
    selectTheme(choices[(choices.indexOf(preference) + 1) % choices.length]);
    try {
      if (preference === 'system') localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, preference);
    } catch {
      // Theme selection still applies when browser storage is unavailable.
    }
  });
}
