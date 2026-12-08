// Single source of truth -> machine-readable views of the profile.
// Used by vite.config.ts to (1) prerender semantic HTML + JSON-LD into index.html
// and (2) emit /llms.txt, /index.md, /zh/index.md, /profile.json, /robots.txt, /sitemap.xml.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
export const profilePath = resolve(here, '../src/content/profile.json');
export const loadProfile = () => JSON.parse(readFileSync(profilePath, 'utf8'));

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pick = (v, lang) => (v && typeof v === 'object' ? v[lang] ?? v.en : v);
const doiUrl = (p) => p.url || (p.doi ? `https://doi.org/${p.doi}` : '');

export function renderMarkdown(p, lang = 'en') {
  const t = (v) => pick(v, lang);
  const H = lang === 'zh'
    ? { research: '研究方向', projects: '项目', pubs: '论文', grants: '课题', teaching: '教学', mentoring: '指导与组织', timeline: '经历', writing: '近期写作', interests: '兴趣', contact: '联系', founded: '创办与组织' }
    : { research: 'Research', projects: 'Projects', pubs: 'Publications', grants: 'Grants', teaching: 'Teaching', mentoring: 'Student mentoring', timeline: 'Timeline', writing: 'Recent writing', interests: 'Interests', contact: 'Contact', founded: 'Founded & organised' };
  const L = [];
  L.push(`# ${p.name.en} (${p.name.zh})`, '');
  L.push(`> ${t(p.tagline)}`, '');
  L.push(`- ${t(p.role)}`, `- ${t(p.location)}`, `- Email: ${p.email}`, `- Web: ${p.site}`, `- Updated: ${p.updated}`, '');
  L.push(t(p.bio), '');
  L.push(`## ${H.research}`, '');
  for (const r of p.research) L.push(`- **${t(r.title)}** — ${t(r.desc)}`);
  L.push('', lang === 'zh' ? '### 正在做的研究 · 邀请合作' : '### Current research · Open to collaboration', '');
  for (const topic of p.currentResearch) {
    L.push(`- **${t(topic.title)}** — ${t(topic.desc)} ${lang === 'zh' ? '合作方向' : 'Collaboration'} · ${t(topic.collaboration)}`);
  }
  L.push(`- [${lang === 'zh' ? '发邮件聊合作' : 'Email about collaboration'}](mailto:${p.email})`);
  L.push('', `## ${H.projects}`, '');
  for (const x of p.projects) {
    L.push(`- ${x.url ? `[${x.name}](${x.url})` : `**${x.name}**`} \`${x.status}\` — ${t(x.desc)}`);
    for (const item of x.related ?? []) L.push(`  - [${t(item.name)}](${item.url}) — ${t(item.desc)}`);
  }
  L.push('', `## ${H.pubs}`, '');
  for (const x of p.publications) {
    const link = doiUrl(x);
    L.push(`- ${x.authors} (${x.year}). ${link ? `[${x.title}](${link})` : x.title}. *${x.venue}*.${x.doi ? ` DOI: ${x.doi}` : ''}`);
  }
  L.push('', `## ${H.grants}`, '');
  for (const g of p.grants) L.push(`- ${g.role} · ${t(g.funder)}: ${t(g.title)}`);
  L.push('', `## ${H.teaching}`, '');
  for (const c of p.teaching) L.push(`- ${t(c.course)} — ${t(c.school)}, ${c.years}`);
  L.push('', lang === 'zh' ? '### 教学与数据资源' : '### Teaching and data resources', '');
  for (const resource of p.teachingResources) L.push(`- [${t(resource.name)}](${resource.url}) — ${t(resource.desc)}`);
  L.push('', `## ${H.mentoring}`, '');
  for (const a of p.mentoring.awards) L.push(`- ${a[lang]}`);
  L.push('', `### ${H.founded}`, '');
  for (const a of p.mentoring.founded) L.push(`- ${a[lang]}`);
  L.push('', `## ${H.timeline}`, '');
  for (const e of p.timeline) L.push(`- ${e.when}: ${e[lang]}`);
  L.push('', `## ${H.writing}`, '');
  for (const w of p.writing) L.push(`- ${w.date} [${w.title}](${w.url}) (${t(w.track)})`);
  L.push(`- All posts: https://blog.chunlin.ch/ · RSS: https://blog.chunlin.ch/rss.xml`);
  L.push('', `## ${H.interests}`, '');
  for (const i of p.interests) L.push(`- [${t(i.label)}](${i.url.startsWith('/') ? p.site + i.url : i.url})`);
  L.push('', `## ${H.contact}`, '', `- ${p.email}`);
  const github = p.links.find(({ id }) => id === 'github');
  if (github) L.push(`- ${github.url}`);
  L.push('');
  return L.join('\n');
}

export function renderLlmsTxt(p) {
  return [
    `# ${p.name.en} (${p.name.zh})`,
    '',
    `> ${p.tagline.en} ${p.role.en}, ${p.location.en}.`,
    '',
    'This site is designed to be read by people and by agents. Everything on the homepage is also available as plain Markdown and JSON; prefer those over scraping HTML.',
    '',
    '## Profile',
    '',
    `- [Profile in Markdown (English)](${p.site}/index.md): full homepage content, single file`,
    `- [Profile in Markdown (中文)](${p.site}/zh/index.md): same content in Chinese`,
    `- [Structured profile (JSON-LD, schema.org Person)](${p.site}/profile.json): name, affiliation, publications, projects`,
    '',
    '## Live interfaces',
    '',
    `- [MCP server](${p.site}/mcp): read-only, Streamable HTTP. Tools: get_profile, list_projects, list_publications, search_profile, ask, latest_posts. Add with \`claude mcp add --transport http chunlin ${p.site}/mcp\``,
    `- [Ask API](${p.site}/api/ask?q=PaperDaily): GET ?q=…&lang=en|zh or POST {"q": "..."}; answers only from this profile, with [n] citations and source URLs`,
    `- [Status](${p.site}/api/now): JSON with PaperDaily's live paper counts and the newest explainer post`,
    `- Terminal: \`curl ${p.site.replace('https://', '')}\` prints a plain-text business card (add ?lang=zh for Chinese, ?color=0 for no ANSI colour)`,
    '',
    '## Projects',
    '',
    ...p.projects.filter((x) => x.url).flatMap((x) => [
      `- [${x.name}](${x.url}): ${x.desc.en}`,
      ...(x.related ?? []).map((item) => `  - [${item.name.en}](${item.url}): ${item.desc.en}`),
    ]),
    '',
    '## Research and teaching',
    '',
    ...p.currentResearch.map((topic) => `- [${topic.title.en}](${p.site}/#current-research): ${topic.desc.en}`),
    ...p.teachingResources.map((resource) => `- [${resource.name.en}](${resource.url}): ${resource.desc.en}`),
    '',
    '## Publications',
    '',
    ...p.publications.map((x) => `- ${doiUrl(x) ? `[${x.title}](${doiUrl(x)})` : x.title} (${x.year}), ${x.venue}`),
    '',
    '## Optional',
    '',
    `- [Blog (paper explainers, Chinese)](https://blog.chunlin.ch/): daily posts on LLMs/agents and higher education, RSS at https://blog.chunlin.ch/rss.xml`,
    `- [Travel gallery](${p.site}/travel)`,
    `- Contact: ${p.email}`,
    '',
  ].join('\n');
}

export function renderJsonLd(p) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: p.site + '/',
    dateModified: p.updated,
    hasPart: p.teachingResources.map((resource) => ({
      '@type': 'LearningResource', name: resource.name.en, url: resource.url, description: resource.desc.en,
    })),
    mainEntity: {
      '@type': 'Person',
      '@id': p.site + '/#person',
      name: p.name.en,
      alternateName: p.name.zh,
      url: p.site + '/',
      email: 'mailto:' + p.email,
      jobTitle: 'Senior Experimentalist',
      description: p.tagline.en,
      worksFor: { '@type': 'CollegeOrUniversity', name: 'Southwestern University of Finance and Economics', alternateName: '西南财经大学', url: 'https://www.swufe.edu.cn/' },
      alumniOf: { '@type': 'CollegeOrUniversity', name: 'Southwestern University of Finance and Economics' },
      address: { '@type': 'PostalAddress', addressLocality: 'Chengdu', addressCountry: 'CN' },
      knowsAbout: [...p.focus, ...p.currentResearch.map((topic) => topic.title.en)],
      sameAs: p.links.filter(({ id }) => id === 'github' || id === 'blog').map(({ url }) => url),
      subjectOf: p.publications.map((x) => ({
        '@type': 'ScholarlyArticle',
        headline: x.title,
        datePublished: String(x.year),
        isPartOf: x.venue,
        ...(x.doi ? { identifier: { '@type': 'PropertyValue', propertyID: 'DOI', value: x.doi } } : {}),
        ...(doiUrl(x) ? { url: doiUrl(x) } : {}),
      })),
      owns: p.projects.filter((x) => x.url).map((x) => ({
        '@type': 'CreativeWork', name: x.name, url: x.url, description: x.desc.en,
        ...(x.related && { hasPart: x.related.map((item) => ({ '@type': 'CreativeWork', name: item.name.en, url: item.url, description: item.desc.en })) }),
      })),
    },
  };
}

// Semantic, JS-free HTML of the homepage. React replaces it on load; crawlers and agents read it as-is.
export function renderStaticHtml(p) {
  const li = (arr) => arr.map((s) => `<li>${s}</li>`).join('');
  const github = p.links.find(({ id }) => id === 'github');
  return `<main id="prerender" class="prerender">
<header><h1>${esc(p.name.en)} <span lang="zh-CN">${esc(p.name.zh)}</span></h1>
<p>${esc(p.role.en)} · ${esc(p.location.en)}</p><p>${esc(p.tagline.en)}</p><p>${esc(p.bio.en)}</p>
<p><a href="mailto:${p.email}">${p.email}</a>${github ? ` · <a href="${esc(github.url)}">GitHub</a>` : ''} · <a href="/index.md">Markdown</a> · <a href="/llms.txt">llms.txt</a></p></header>
<section id="research"><h2>Research</h2><ul>${li(p.research.map((r) => `<strong>${esc(r.title.en)}</strong> — ${esc(r.desc.en)}`))}</ul></section>
<section id="current-research"><h2>Current research · Open to collaboration</h2><ul>${li(p.currentResearch.map((topic) => `<strong>${esc(topic.title.en)}</strong> — ${esc(topic.desc.en)} Collaboration: ${esc(topic.collaboration.en)}.`))}</ul><p><a href="mailto:${esc(p.email)}">Email about collaboration</a></p></section>
<section id="projects"><h2>Projects</h2><ul>${li(p.projects.map((x) => `${x.url ? `<a href="${esc(x.url)}">${esc(x.name)}</a>` : esc(x.name)} (${esc(x.status)}) — ${esc(x.desc.en)}${x.related ? `<ul>${li(x.related.map((item) => `<a href="${esc(item.url)}">${esc(item.name.en)}</a> — ${esc(item.desc.en)}`))}</ul>` : ''}`))}</ul></section>
<section id="publications"><h2>Publications</h2><ol>${li(p.publications.map((x) => `${esc(x.authors)} (${x.year}). ${doiUrl(x) ? `<a href="${doiUrl(x)}">${esc(x.title)}</a>` : esc(x.title)}. <em>${esc(x.venue)}</em>.`))}</ol></section>
<section id="teaching"><h2>Teaching &amp; mentoring</h2><ul>${li(p.teaching.map((c) => `${esc(c.course.en)} — ${esc(c.school.en)}, ${c.years}`))}${li(p.mentoring.awards.map((a) => esc(a.en)))}</ul></section>
<section><h2>Teaching and data resources</h2><ul>${li(p.teachingResources.map((resource) => `<a href="${esc(resource.url)}">${esc(resource.name.en)}</a> — ${esc(resource.desc.en)}`))}</ul></section>
<section id="timeline"><h2>Timeline</h2><ul>${li(p.timeline.map((e) => `${e.when}: ${esc(e.en)}`))}</ul></section>
</main>`;
}

export const renderRobots = (p) => `User-agent: *\nAllow: /\nDisallow: /travel/admin\n\n# Agents: start at ${p.site}/llms.txt\nSitemap: ${p.site}/sitemap.xml\n`;
export const renderSitemap = (p) => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', '/research/', '/teaching/', '/blog/', '/travel', '/index.md', '/zh/index.md', '/llms.txt'].map((u) => `  <url><loc>${p.site}${u}</loc><lastmod>${p.updated}</lastmod></url>`).join('\n')}\n</urlset>\n`;
