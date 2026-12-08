import { useEffect, useState } from 'react';
import { useLang } from '../i18n';

const LINES = [
  ['chunlin.ch boot', ''],
  ['mounting /research', 'ok'],
  ['mounting /projects', 'ok'],
  ['linking paperdaily.org', 'ok'],
  ['linking blog.chunlin.ch', 'ok'],
  ['linking eu.chunlin.ch', 'ok'],
  ['serving /llms.txt /mcp', 'ok'],
  ['welcome.', ''],
] as const;

const STEP = 85;

function shouldBoot() {
  if (typeof window === 'undefined') return false;
  if (navigator.webdriver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (new URLSearchParams(location.search).has('noboot')) return false;
  try { return !localStorage.getItem('booted'); } catch { return false; }
}

/** First-visit boot sequence (~0.9s). Plays once, any key or tap skips it, `boot` replays it. */
export default function Boot({ replay = false }: { replay?: boolean }) {
  const { lang } = useLang();
  const [on, setOn] = useState(() => replay || shouldBoot());
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!on) return;
    try { localStorage.setItem('booted', '1'); } catch { /* ignore */ }
    const id = setInterval(() => setN((x) => x + 1), STEP);
    const done = setTimeout(() => setOn(false), STEP * (LINES.length + 3));
    const skip = () => setOn(false);
    window.addEventListener('keydown', skip);
    window.addEventListener('pointerdown', skip);
    return () => { clearInterval(id); clearTimeout(done); window.removeEventListener('keydown', skip); window.removeEventListener('pointerdown', skip); };
  }, [on]);

  if (!on) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-start bg-bg p-6 font-mono text-[13px] sm:p-10" aria-hidden="true">
      <div className="w-full max-w-xl">
        {LINES.slice(0, n).map(([l, s], i) => (
          <p key={i} className="leading-6 text-muted">
            <span className="text-faint">[{(i * 0.087).toFixed(3).padStart(7, ' ')}]</span> {l}
            {s && <span className="float-right text-primary">[ {s} ]</span>}
          </p>
        ))}
        <p className="mt-6 text-xs text-faint">{lang === 'zh' ? '按任意键跳过' : 'press any key to skip'}</p>
      </div>
    </div>
  );
}
