// `curl chunlin.ch` → a colour business card for the terminal.
import { githubUrl, profile, type Lang } from './profile-index';

const ESC = '\x1b[';
const rgb = (r: number, g: number, b: number) => `${ESC}38;2;${r};${g};${b}m`;
const C = {
  teal: rgb(94, 234, 212),
  amber: rgb(245, 185, 113),
  violet: rgb(167, 139, 250),
  text: rgb(232, 232, 236),
  muted: rgb(142, 142, 152),
  faint: rgb(90, 90, 99),
  bold: `${ESC}1m`,
  reset: `${ESC}0m`,
};

// display width: CJK and fullwidth characters take two columns
const wide = (cp: number) => (cp >= 0x1100 && cp <= 0x115f) || (cp >= 0x2e80 && cp <= 0xa4cf) || (cp >= 0xac00 && cp <= 0xd7a3) || (cp >= 0xf900 && cp <= 0xfaff) || (cp >= 0xfe30 && cp <= 0xfe4f) || (cp >= 0xff00 && cp <= 0xff60) || (cp >= 0xffe0 && cp <= 0xffe6);
// eslint-disable-next-line no-control-regex
const width = (s: string) => [...s.replace(/\x1b\[[0-9;]*m/g, '')].reduce((n, ch) => n + (wide(ch.codePointAt(0)!) ? 2 : 1), 0);

function wrap(s: string, max: number): string[] {
  const out: string[] = [];
  let line = '';
  // break on spaces for latin text, anywhere for CJK
  const parts = s.match(/[\u3400-\u9fff\uff00-\uffef，。、；：“”（）]|[^\s\u3400-\u9fff\uff00-\uffef，。、；：“”（）]+|\s+/g) ?? [];
  for (const part of parts) {
    if (/^\s+$/.test(part)) { if (line) line += ' '; continue; }
    if (width(line + part) > max && line.trim()) { out.push(line.trimEnd()); line = ''; }
    line += part;
  }
  if (line.trim()) out.push(line.trimEnd());
  return out;
}

export function renderCard(lang: Lang = 'en', color = true): string {
  const p = profile;
  const t = (v: { en: string; zh: string }) => v[lang];
  const W = 66; // inner width
  const c = (k: keyof typeof C) => (color ? C[k] : '');
  const rows: string[] = [];
  const row = (s = '') => rows.push(s);
  const pad = (s: string) => s + ' '.repeat(Math.max(0, W - width(s)));

  row(`${c('amber')}chunlin@ch${c('faint')}:${c('teal')}~${c('faint')}$${c('reset')} whoami`);
  row();
  row(`${c('bold')}${c('text')}${lang === 'zh' ? p.name.zh : p.name.en}${c('reset')}  ${c('muted')}${lang === 'zh' ? p.name.en : p.name.zh}${c('reset')}`);
  for (const l of wrap(t(p.role), W)) row(`${c('muted')}${l}${c('reset')}`);
  row();
  for (const l of wrap(t(p.tagline), W)) row(`${c('text')}${l}${c('reset')}`);
  row();
  row(`${c('faint')}focus  ${c('teal')}${p.focus.slice(0, 4).join(' · ')}${c('reset')}`);
  row();
  row(`${c('amber')}${lang === 'zh' ? '项目' : 'projects'}${c('reset')}`);
  for (const x of p.projects.filter((x) => x.url)) {
    const name = x.name.padEnd(0);
    const url = x.url!.replace(/^https?:\/\//, '').replace(/\/$/, '');
    row(`  ${c('teal')}›${c('reset')} ${c('text')}${name}${c('reset')}${' '.repeat(Math.max(1, 30 - width(name)))}${c('muted')}${url}${c('reset')}`);
    for (const item of x.related ?? []) {
      const label = t(item.name);
      const link = new URL(item.url).hostname;
      row(`    ${c('faint')}↳${c('reset')} ${label}${' '.repeat(Math.max(1, 28 - width(label)))}${c('muted')}${link}${c('reset')}`);
    }
  }
  row();
  row(`${c('amber')}${lang === 'zh' ? '联系' : 'contact'}${c('reset')}`);
  row(`  ${c('faint')}mail${c('reset')}    ${c('teal')}${p.email}${c('reset')}`);
  if (githubUrl) row(`  ${c('faint')}github${c('reset')}  ${c('text')}${githubUrl.replace('https://', '')}${c('reset')}`);
  row(`  ${c('faint')}web${c('reset')}     ${c('text')}chunlin.ch${c('reset')}`);
  row();
  row(`${c('amber')}${lang === 'zh' ? '试试' : 'try'}${c('reset')}`);
  row(`  ${c('muted')}curl "chunlin.ch/api/ask?q=${lang === 'zh' ? 'GPU虚拟化' : 'gpu+virtualization'}"${c('reset')}`);
  row(`  ${c('muted')}curl chunlin.ch/llms.txt${c('reset')}`);
  row(`  ${c('muted')}curl "chunlin.ch/?lang=${lang === 'zh' ? 'en' : 'zh'}"${c('reset')}`);

  const top = `${c('faint')}╭${'─'.repeat(W + 2)}╮${c('reset')}`;
  const bot = `${c('faint')}╰${'─'.repeat(W + 2)}╯${c('reset')}`;
  const side = `${c('faint')}│${c('reset')}`;
  return ['', top, ...rows.map((r) => `${side} ${pad(r)} ${side}`), bot, ''].join('\n');
}

export const isTerminalClient = (ua: string | null) => /^(curl|wget|httpie|xh|fetch|aria2|powershell|libcurl)/i.test(ua ?? '') || /\b(curl|Wget|HTTPie)\//.test(ua ?? '');
