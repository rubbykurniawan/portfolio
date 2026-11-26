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
  const select = document.querySelector('#theme-select');
  let preference = storedPreference();
  if (select) select.value = preference;
  apply(preference);

  select?.addEventListener('change', () => {
    preference = choices.has(select.value) ? select.value : 'system';
    try {
      if (preference === 'system') localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, preference);
    } catch {
      // Theme selection still applies when browser storage is unavailable.
    }
    apply(preference);
  });

  media.addEventListener('change', () => {
    if (preference === 'system') apply('system');
  });
}
