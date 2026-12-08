// Renders terminal-style share cards (1200×630 PNG) into public/og/.
// Run locally after editing profile.json:  npm run og
// Needs a CJK font on the machine (WenQuanYi Zen Hei / Noto Sans CJK); CI does not run this, the PNGs are committed.
import { Resvg } from '@resvg/resvg-js';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { loadProfile } from './agent-content.mjs';

const p = loadProfile();
const FONTS = [
  '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf',
  '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf',
  '/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc',
  '/System/Library/Fonts/PingFang.ttc',
  '/System/Library/Fonts/Menlo.ttc',
  '/System/Library/Fonts/Hiragino Sans GB.ttc',
  '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',
].filter(existsSync);

const C = { bg: '#0B0B0D', surface: '#141417', border: '#26262B', text: '#E8E8EC', muted: '#8E8E98', faint: '#5A5A63', teal: '#5EEAD4', amber: '#F5B971', violet: '#A78BFA' };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const MONO = "DejaVu Sans Mono, Menlo, WenQuanYi Zen Hei, PingFang SC, Noto Sans CJK SC, Hiragino Sans GB, monospace";
const SANS = "WenQuanYi Zen Hei, PingFang SC, Noto Sans CJK SC, Hiragino Sans GB, DejaVu Sans, Menlo, sans-serif";
const w = (s) => [...s].reduce((n, c) => n + (/[\u2e80-\uffff]/.test(c) ? 2 : 1), 0);

function wrap(s, max) {
  const out = []; let line = '';
  for (const part of s.match(/[\u3400-\u9fff\uff00-\uffef，。、；：“”（）]|[^\s\u3400-\u9fff\uff00-\uffef，。、；：“”（）]+|\s+/g) ?? []) {
    if (/^\s+$/.test(part)) { if (line) line += ' '; continue; }
    if (w(line + part) > max && line.trim()) { out.push(line.trim()); line = ''; }
    line += part;
  }
  if (line.trim()) out.push(line.trim());
  return out;
}

function card({ cmd, title, sub, body, foot, accent = C.teal }) {
  const lines = wrap(body, 60).slice(0, 3);
  const titleSize = w(title) > 26 ? 52 : 64;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${C.bg}"/>
  <rect x="40" y="40" width="1120" height="550" rx="18" fill="${C.surface}" stroke="${C.border}" stroke-width="2"/>
  <circle cx="78" cy="78" r="8" fill="#3a3a40"/><circle cx="104" cy="78" r="8" fill="#3a3a40"/><circle cx="130" cy="78" r="8" fill="#3a3a40"/>
  <text x="1120" y="86" text-anchor="end" font-family="${MONO}" font-size="22" fill="${C.faint}">~/chunlin.ch</text>
  <line x1="40" y1="116" x2="1160" y2="116" stroke="${C.border}" stroke-width="2"/>
  <text x="88" y="182" font-family="${MONO}" font-size="28"><tspan fill="${C.amber}">chunlin@ch</tspan><tspan fill="${C.faint}">:</tspan><tspan fill="${C.teal}">~</tspan><tspan fill="${C.faint}">$ </tspan><tspan fill="${C.muted}">${esc(cmd)}</tspan></text>
  <text x="88" y="${titleSize === 64 ? 278 : 270}" font-family="${SANS}" font-weight="700" font-size="${titleSize}" fill="${C.text}">${esc(title)}</text>
  <text x="88" y="330" font-family="${MONO}" font-size="26" fill="${accent}">${esc(sub)}</text>
  ${lines.map((l, i) => `<text x="88" y="${392 + i * 42}" font-family="${SANS}" font-size="29" fill="${C.muted}">${esc(l)}</text>`).join('\n  ')}
  <text x="88" y="556" font-family="${MONO}" font-size="22" fill="${C.faint}">${esc(foot)}</text>
  <rect x="${88 + w(foot) * 13.3 + 8}" y="536" width="13" height="26" fill="${C.teal}"/>
</svg>`;
}

function render(name, svg) {
  const png = new Resvg(svg, { font: { fontFiles: FONTS, loadSystemFonts: false, defaultFontFamily: 'DejaVu Sans Mono' } }).render().asPng();
  writeFileSync(`public/og/${name}.png`, png);
  console.log('og:', name, png.length);
}

mkdirSync('public/og', { recursive: true });
render('home-en', card({ cmd: 'whoami', title: `${p.name.en}  ${p.name.zh}`, sub: p.focus.slice(0, 4).join(' · '), body: p.tagline.en, foot: 'chunlin.ch · curl chunlin.ch' }));
render('home-zh', card({ cmd: 'whoami', title: `${p.name.zh}  ${p.name.en}`, sub: p.focus.slice(0, 4).join(' · '), body: p.tagline.zh, foot: 'chunlin.ch · curl chunlin.ch' }));
for (const x of p.projects) {
  for (const lang of ['en', 'zh']) {
    render(lang === 'en' ? x.id : `${x.id}-zh`, card({
      cmd: `open ${x.id}`, title: x.name, sub: `[${x.status}] ${x.url ? x.url.replace(/^https?:\/\//, '').replace(/\/$/, '') : 'chunlin.ch/p/' + x.id}`,
      body: x.desc[lang], foot: `chunlin.ch/p/${x.id} · ${p.name.en}`, accent: x.status === 'active' ? C.amber : C.teal,
    }));
  }
}
