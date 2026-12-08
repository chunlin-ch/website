import { useEffect, useMemo, useRef, useState } from 'react';
import mask from '../content/landmask.json';
import profile from '../content/profile.json';
import { useLang } from '../i18n';

// 180×90 land mask (2° cells), one hex string per row, top row = 90°N.
const LAND: boolean[][] = (mask as string[]).map((hex) => {
  const bits = BigInt('0x' + hex).toString(2).padStart(180, '0');
  return [...bits].map((b) => b === '1');
});
const isLand = (lat: number, lon: number) => {
  const r = Math.min(89, Math.max(0, Math.floor((90 - lat) / 2)));
  const c = ((Math.floor((lon + 180) / 2) % 180) + 180) % 180;
  return LAND[r][c];
};

type Pin = { id: string; lat: number; lng: number; label: string; url: string; home?: boolean };
const RAD = Math.PI / 180;
const SHADE = '.,:;=+*#%';

/** A spinning ASCII globe with FieldNotes' twelve visits and home (Chengdu). Hover pauses; pins are links. */
export default function Globe() {
  const { lang } = useLang();
  const [lon0, setLon0] = useState(40);
  const paused = useRef(false);
  const W = 60, H = 33, lat0 = 28;

  const pins: Pin[] = useMemo(() => [
    { id: 'chengdu', lat: 30.66, lng: 104.07, label: lang === 'zh' ? '成都（家）' : 'Chengdu (home)', url: '#top', home: true },
    ...profile.fieldnotes.map((f) => ({ id: f.slug, lat: f.lat, lng: f.lng, label: f.name[lang], url: `https://eu.chunlin.ch/read/${f.slug}/` })),
  ], [lang]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => { if (!paused.current) setLon0((l) => (l + 2) % 360); }, 90);
    return () => clearInterval(id);
  }, []);

  const grid = useMemo(() => {
    const rows: (string | Pin)[][] = [];
    const sp = Math.sin(lat0 * RAD), cp = Math.cos(lat0 * RAD);
    const L = { x: -0.5, y: 0.5, z: 0.7 };
    for (let y = 0; y < H; y++) {
      const row: (string | Pin)[] = [];
      for (let x = 0; x < W; x++) {
        const u = (x - W / 2 + 0.5) / (W / 2), v = -(y - H / 2 + 0.5) / (H / 2);
        const rho = Math.hypot(u, v);
        if (rho > 1) { row.push(' '); continue; }
        const c = Math.asin(rho), sc = Math.sin(c), cc = Math.cos(c);
        const lat = rho === 0 ? lat0 : Math.asin(cc * sp + (v * sc * cp) / rho) / RAD;
        const lon = lon0 + Math.atan2(u * sc, rho * cc * cp - v * sc * sp) / RAD;
        const z = Math.sqrt(Math.max(0, 1 - rho * rho));
        if (isLand(lat, ((lon + 540) % 360) - 180)) {
          const lit = Math.max(0, u * L.x + v * L.y + z * L.z);
          row.push(SHADE[Math.min(SHADE.length - 1, 1 + Math.floor(lit * (SHADE.length - 1)))]);
        } else row.push(rho > 0.97 ? '·' : ' ');
      }
      rows.push(row);
    }
    // forward-project pins onto the visible hemisphere
    for (const p of pins) {
      const φ = p.lat * RAD, λ = (p.lng - lon0) * RAD;
      const cosc = sp * Math.sin(φ) + cp * Math.cos(φ) * Math.cos(λ);
      if (cosc <= 0.05) continue;
      const u = Math.cos(φ) * Math.sin(λ), v = cp * Math.sin(φ) - sp * Math.cos(φ) * Math.cos(λ);
      const x = Math.round(u * (W / 2) + W / 2 - 0.5), y = Math.round(-v * (H / 2) + H / 2 - 0.5);
      if (rows[y]?.[x] !== undefined) rows[y][x] = p;
    }
    return rows;
  }, [lon0, pins]);

  return (
    <div onMouseEnter={() => (paused.current = true)} onMouseLeave={() => (paused.current = false)}>
      <pre className="select-none overflow-x-auto text-[11px] leading-[1.05] text-primary/70 sm:text-[12px]" aria-label={lang === 'zh' ? '旋转的字符地球' : 'Spinning ASCII globe'}>
        {grid.map((row, y) => (
          <div key={y}>
            {row.map((c, x) => typeof c === 'string' ? c : (
              <a key={x} href={c.url} {...(c.url.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} title={c.label} className={c.home ? 'font-bold text-secondary' : 'font-bold text-accent hover:text-text'}>{c.home ? '★' : '◆'}</a>
            ))}
          </div>
        ))}
      </pre>
      <p className="mt-2 text-xs text-muted">
        <span className="text-secondary">★</span> {lang === 'zh' ? '成都' : 'Chengdu'} · <span className="text-accent">◆</span>{' '}
        {lang === 'zh' ? '西欧现场志 12 次寻访：' : 'FieldNotes, 12 field visits: '}
        {profile.fieldnotes.map((f, i) => (
          <span key={f.slug}>{i ? ' · ' : ''}<a href={`https://eu.chunlin.ch/read/${f.slug}/`} target="_blank" rel="noopener noreferrer" className="hover:text-primary">{f.name[lang]}</a></span>
        ))}
      </p>
    </div>
  );
}
