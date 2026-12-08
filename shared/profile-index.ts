// Shared by Cloudflare Pages Functions (/api/ask, /mcp, curl card).
// Turns profile.json into small, citable documents and searches them with a tiny
// keyword + CJK-bigram ranker. No embeddings, no external calls: answers can only
// come from what the profile says.
import profile from '../src/content/profile.json';

export type Lang = 'en' | 'zh';
export type Profile = typeof profile;
export type Doc = { id: string; kind: string; title: string; text: string; url: string };

type Bi = { en: string; zh: string };
const pick = (v: Bi | string, lang: Lang) => (typeof v === 'string' ? v : v[lang] ?? v.en);
const SITE = profile.site;

export { profile };
export const githubUrl = profile.links.find(({ id }) => id === 'github')?.url;

export function buildDocs(lang: Lang): Doc[] {
  const p = profile;
  const t = (v: Bi | string) => pick(v, lang);
  const at = (anchor: string) => `${SITE}/${lang === 'zh' ? '?lang=zh' : ''}#${anchor}`;
  const docs: Doc[] = [];
  docs.push({
    id: 'about',
    kind: 'about',
    title: `${p.name.en} ${p.name.zh}`,
    text: `${t(p.role)}. ${t(p.location)}. ${t(p.tagline)} ${t(p.bio)} Email: ${p.email}.`,
    url: at('top'),
  });
  if (githubUrl) docs.push({ id: 'contact/github', kind: 'contact', title: 'GitHub', text: githubUrl, url: githubUrl });
  for (const r of p.research) docs.push({ id: `research/${r.id}`, kind: 'research', title: t(r.title), text: `${t(r.desc)} ${r.tags.join(', ')}`, url: at('research') });
  for (const topic of p.currentResearch) {
    docs.push({
      id: `research/current/${topic.id}`,
      kind: 'current research',
      title: t(topic.title),
      text: `${t(topic.desc)} ${lang === 'zh' ? '合作方向' : 'Collaboration'}: ${t(topic.collaboration)}.`,
      url: at('current-research'),
    });
  }
  for (const x of p.projects) {
    docs.push({ id: `project/${x.id}`, kind: 'project', title: x.name, text: `${t(x.desc)} (${x.status})`, url: x.url || at('projects') });
    for (const item of x.related ?? []) {
      docs.push({ id: `project/${item.id}`, kind: 'project', title: t(item.name), text: t(item.desc), url: item.url });
    }
  }
  for (const resource of p.teachingResources) {
    docs.push({ id: `teaching/resource/${resource.id}`, kind: 'teaching resource', title: t(resource.name), text: t(resource.desc), url: resource.url });
  }
  p.publications.forEach((x, i) => {
    const titleEn = 'titleEn' in x ? (x as { titleEn?: string }).titleEn ?? '' : '';
    const doi = 'doi' in x ? (x as { doi?: string }).doi : undefined;
    const url = ('url' in x && (x as { url?: string }).url) || (doi ? `https://doi.org/${doi}` : at('publications'));
    docs.push({ id: `paper/${i + 1}`, kind: 'publication', title: x.title, text: `${titleEn} ${x.authors} (${x.year}). ${x.venue}.${doi ? ` DOI ${doi}` : ''}`, url });
  });
  p.grants.forEach((g, i) => docs.push({ id: `grant/${i + 1}`, kind: 'grant', title: t(g.title), text: `${g.role === 'PI' ? (lang === 'zh' ? '主持' : 'Principal investigator') : (lang === 'zh' ? '参研' : 'Co-investigator')} · ${t(g.funder)}`, url: at('publications') }));
  p.teaching.forEach((c, i) => docs.push({ id: `course/${i + 1}`, kind: 'teaching', title: t(c.course), text: `${t(c.school)}, ${c.years}`, url: at('teaching') }));
  p.mentoring.awards.forEach((a, i) => docs.push({ id: `award/${i + 1}`, kind: 'mentoring', title: a[lang], text: lang === 'zh' ? '指导学生获奖' : 'Award won by students he mentored', url: at('teaching') }));
  p.mentoring.founded.forEach((a, i) => docs.push({ id: `founded/${i + 1}`, kind: 'mentoring', title: a[lang], text: lang === 'zh' ? '创办与组织' : 'Founded or organised', url: at('teaching') }));
  p.timeline.forEach((e, i) => docs.push({ id: `timeline/${i + 1}`, kind: 'timeline', title: e[lang], text: e.when, url: at('teaching') }));
  for (const w of p.writing) docs.push({ id: `post/${w.date}`, kind: 'writing', title: w.title, text: `${w.date} · ${t(w.track)}`, url: w.url });
  for (const n of p.log ?? []) docs.push({ id: `log/${n.date}-${n.tag}`, kind: 'log', title: pick(n.msg, lang), text: `${n.date} · ${n.tag}`, url: n.url || at('log') });
  for (const i of p.interests) docs.push({ id: `interest/${i.id}`, kind: 'interest', title: t(i.label), text: i.hint, url: i.url.startsWith('/') ? `${SITE}${i.url}` : i.url });
  return docs;
}

const STOP = new Set('the a an of and or to in on for is are was were what which who how does do did his her he she it its with about at by from me you your chen chunlin 陈春林 春林 他 的 了 是 吗 呢 什么 哪些 哪个 有 在 和 做 过 吗？'.split(' '));

export function tokens(s: string): string[] {
  const lower = s.toLowerCase();
  const out: string[] = [];
  for (const w of lower.match(/[a-z0-9][a-z0-9+.#-]*/g) ?? []) if (w.length > 1 && !STOP.has(w)) out.push(w.replace(/s$/, ''));
  for (const run of lower.match(/[\u3400-\u9fff]+/g) ?? []) {
    if (run.length === 1) { if (!STOP.has(run)) out.push(run); continue; }
    for (let i = 0; i < run.length - 1; i++) { const bg = run.slice(i, i + 2); if (!STOP.has(bg)) out.push(bg); }
  }
  return out;
}

export function search(query: string, lang: Lang, k = 6): (Doc & { score: number })[] {
  // search both languages so an English question still finds Chinese-only titles, then keep the asked language
  const docs = buildDocs(lang);
  const other = buildDocs(lang === 'en' ? 'zh' : 'en');
  const q = tokens(query);
  if (!q.length) return [];
  const scored = docs.map((d, i) => {
    const title = new Set(tokens(d.title + ' ' + other[i].title));
    const body = new Set(tokens(d.text + ' ' + other[i].text + ' ' + d.kind));
    let score = 0;
    for (const w of q) {
      if (title.has(w)) score += 3;
      else if (body.has(w)) score += 1.5;
      else for (const b of title) if (b.length > 3 && (b.startsWith(w) || w.startsWith(b))) { score += 1; break; }
    }
    return { ...d, score };
  });
  return scored.filter((d) => d.score > 0).sort((a, b) => b.score - a.score).slice(0, k);
}
