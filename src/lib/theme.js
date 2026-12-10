export const themes = {
  bryanos: { label: 'violet night, the default' },
  phosphor: { label: 'green CRT phosphor' },
  amber: { label: 'amber monochrome monitor' },
  paper: { label: 'light, for daytime reading' },
};

const KEY = 'bryanos:theme';

export function initialTheme() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved && themes[saved]) return saved;
  } catch {
    /* storage unavailable */
  }
  return 'bryanos';
}

export function applyTheme(name) {
  document.documentElement.dataset.theme = name;
  try {
    localStorage.setItem(KEY, name);
  } catch {
    /* storage unavailable */
  }
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta && bg) meta.setAttribute('content', bg);
}

/** Reads the current theme colors (hex, without #) for third-party URLs and canvas drawing. */
export function themeColors() {
  const s = getComputedStyle(document.documentElement);
  const get = (v) => s.getPropertyValue(v).trim().replace('#', '');
  return { bg: get('--bg'), fg: get('--fg'), muted: get('--muted'), accent: get('--accent'), accent2: get('--accent-2') };
}
