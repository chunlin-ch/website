export const THEMES = ['default', 'amber', 'green'] as const;
export type Theme = (typeof THEMES)[number];

export function applyTheme(t: Theme) {
  const root = document.documentElement;
  if (t === 'default') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', t);
  const meta = document.querySelector('meta[name="theme-color"]');
  meta?.setAttribute('content', t === 'amber' ? '#100b04' : t === 'green' ? '#040c06' : '#0b0b0d');
  try { localStorage.setItem('theme', t); } catch { /* private mode */ }
}

export function savedTheme(): Theme {
  try {
    const t = localStorage.getItem('theme');
    return (THEMES as readonly string[]).includes(t ?? '') ? (t as Theme) : 'default';
  } catch {
    return 'default';
  }
}
