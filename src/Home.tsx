import { useEffect, useMemo, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowUpRight, Check, Copy, Github, Link2, Mail } from 'lucide-react';
import logoIcon from './assets/logo-icon.svg';
import { githubUrl, profile } from '../shared/profile-index';
import { useLang } from './i18n';
import { CurrentResearch, TeachingResources } from './ProfileSections';
import { UI } from './ui-strings';
import Terminal, { SECTIONS } from './term/Terminal';
import StatusBar from './term/StatusBar';
import Boot from './term/Boot';
import { shortHash } from './term/hash';
import { useNow } from './term/useNow';


const STATUS_STYLE: Record<string, string> = {
  live: 'text-primary border-primary/30 bg-primary/5',
  daily: 'text-primary border-primary/30 bg-primary/5',
  active: 'text-secondary border-secondary/30 bg-secondary/5',
  stable: 'text-muted border-border',
  public: 'text-muted border-border',
};

const isExternal = (url: string) => /^https?:|^mailto:/.test(url);
const doiUrl = (p: { url?: string; doi?: string }) => p.url || (p.doi ? `https://doi.org/${p.doi}` : '');

/* ───────────────────────── layout primitives ───────────────────────── */

function Section({ id, index, cmd, title, children }: { id: string; index: number; cmd: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-24 border-t border-border pt-10 md:pt-14">
      <div className="mb-8 flex flex-wrap items-baseline gap-x-4 gap-y-1 font-mono">
        <span className="text-xs text-faint tabular-nums" aria-hidden="true">{String(index).padStart(2, '0')}</span>
        <h2 id={`${id}-h`} className="text-lg font-semibold tracking-tight text-text">{title}</h2>
        <span className="ml-auto text-xs text-faint" aria-hidden="true">
          <span className="text-secondary/80">$</span> {cmd}
        </span>
      </div>
      {children}
    </section>
  );
}

function SmartLink({ href, className, children, label }: { href: string; className?: string; children: ReactNode; label?: string }) {
  if (isExternal(href)) {
    return (
      <a href={href} className={className} aria-label={label} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {children}
      </a>
    );
  }
  return <Link to={href} className={className} aria-label={label}>{children}</Link>;
}

/* ───────────────────────── top bar ───────────────────────── */

function TopBar({ onCommand }: { onCommand: () => void }) {
  const { lang, setLang, t } = useLang();
  return (
    <div className="sticky top-0 z-30 border-b border-border/70 bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex h-12 max-w-5xl items-center gap-6 px-5 font-mono text-[13px] sm:px-8">
        <a href="#top" className="flex shrink-0 items-center gap-2 text-text hover:text-primary">
          <img src={logoIcon} alt="" width="22" height="22" />
          <span><span className="text-secondary">~</span>/chunlin.ch<span className="ml-0.5 inline-block h-[14px] w-[7px] translate-y-[2px] animate-blink bg-primary" aria-hidden="true" /></span>
        </a>
        <nav aria-label="Sections" className="hidden flex-1 items-center gap-5 md:flex">
          {SECTIONS.map((s, i) => (
            <a key={s} href={`#${s}`} className="text-muted transition-colors hover:text-primary">
              <span className="text-faint">{i + 1}</span> {t(UI.nav[s])}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <button
            onClick={onCommand}
            className="rounded border border-border px-2 py-0.5 text-xs text-muted transition-colors hover:border-primary/50 hover:text-primary"
            aria-label={lang === 'zh' ? '打开命令行' : 'Open command line'}
          >
            /
          </button>
          <div role="group" aria-label="Language" className="flex overflow-hidden rounded border border-border text-xs">
            {(['en', 'zh'] as const).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`px-2 py-0.5 transition-colors ${lang === l ? 'bg-primary/10 text-primary' : 'text-muted hover:text-text'}`}
              >
                {l === 'en' ? 'EN' : '中'}
              </button>
            ))}
          </div>
        </div>
      </div>
      <nav aria-label={lang === 'zh' ? '页面栏目' : 'Sections'} className="flex gap-x-4 overflow-x-auto border-t border-border/60 px-5 py-2 font-mono text-xs md:hidden">
        {SECTIONS.map((section) => (
          <a key={section} href={`#${section}`} className="shrink-0 text-muted hover:text-primary">{t(UI.nav[section])}</a>
        ))}
      </nav>
    </div>
  );
}

/* ───────────────────────── hero ───────────────────────── */

function Hero() {
  const { t, lang } = useLang();
  return (
    <header id="top" className="pb-14 pt-14 md:pb-20 md:pt-24">
      <p id="about" className="mb-6 scroll-mt-24 font-mono text-[13px] text-muted">
        <span className="text-secondary">chunlin@ch</span>
        <span className="text-faint">:</span>
        <span className="text-primary">~</span>
        <span className="text-faint">$</span> whoami
      </p>
      <h1 className="font-mono text-4xl font-semibold leading-[1.1] tracking-tight text-text sm:text-6xl">
        {lang === 'zh' ? profile.name.zh : profile.name.en}{' '}
        <span className="ml-3 align-middle text-2xl font-normal text-faint sm:ml-4 sm:text-4xl" lang={lang === 'zh' ? 'en' : 'zh-CN'}>
          {lang === 'zh' ? profile.name.en : profile.name.zh}
        </span>
      </h1>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-text/90 sm:text-xl">{t(profile.tagline)}</p>
      <p className="mt-4 max-w-2xl leading-relaxed text-muted">{t(profile.bio)}</p>

      <dl className="mt-8 grid max-w-2xl grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 font-mono text-[13px]">
        <dt className="text-faint">role</dt>
        <dd className="text-text/90">{t(profile.role)}</dd>
        <dt className="text-faint">based</dt>
        <dd className="text-text/90">{t(profile.location)}</dd>
        <dt className="text-faint">focus</dt>
        <dd className="text-primary">{profile.focus.slice(0, 5).join(' · ')}</dd>
      </dl>

      <div className="mt-9 flex flex-wrap gap-3 font-mono text-[13px]">
        <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-2 rounded border border-primary/40 bg-primary/10 px-3 py-1.5 text-primary transition-colors hover:bg-primary/20">
          <Mail size={14} aria-hidden="true" /> {profile.email}
        </a>
        {githubUrl && (
          <a href={githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded border border-border px-3 py-1.5 text-muted transition-colors hover:border-text/30 hover:text-text">
            <Github size={14} aria-hidden="true" /> {new URL(githubUrl).pathname.slice(1)}
          </a>
        )}
        <a href="https://blog.chunlin.ch/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded border border-border px-3 py-1.5 text-muted transition-colors hover:border-text/30 hover:text-text">
          blog <ArrowUpRight size={13} aria-hidden="true" />
        </a>
        <a href="#current-research" className="inline-flex items-center gap-2 rounded border border-border px-3 py-1.5 text-muted transition-colors hover:border-primary/40 hover:text-primary">
          {lang === 'zh' ? '研究合作' : 'Research collaboration'}
        </a>
      </div>
    </header>
  );
}

/* ───────────────────────── sections ───────────────────────── */

function Research() {
  const { t } = useLang();
  return (
    <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-3">
      {profile.research.map((r, i) => (
        <article key={r.id} className="flex flex-col bg-bg p-5 transition-colors hover:bg-surface md:p-6">
          <p className="font-mono text-xs text-faint">0{i + 1}</p>
          <h3 className="mt-3 font-mono text-[15px] font-semibold text-text">{t(r.title)}</h3>
          <p className="mt-3 flex-1 text-[15px] leading-relaxed text-muted">{t(r.desc)}</p>
          <p className="mt-5 flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-primary/80">
            {r.tags.map((tag) => <span key={tag}>#{tag.replace(/\s+/g, '_')}</span>)}
          </p>
        </article>
      ))}
    </div>
  );
}

function Projects({ focus }: { focus?: string }) {
  const { t, lang } = useLang();
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {profile.projects.map((p) => {
        const body = (
          <>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pr-7">
              <h3 className="font-mono text-[15px] font-semibold text-text group-hover:text-primary">{p.name}</h3>
              <span className={`rounded border px-1.5 py-px font-mono text-[11px] uppercase tracking-wide ${STATUS_STYLE[p.status] ?? STATUS_STYLE.public}`}>{p.status}</span>
              {p.url && <ArrowUpRight size={15} className="shrink-0 text-faint transition-colors group-hover:text-primary" aria-hidden="true" />}
            </div>
            <p className="mt-2.5 text-[15px] leading-relaxed text-muted">{t(p.desc)}</p>
            {p.url && <p className="mt-3 break-words font-mono text-xs text-faint">{new URL(p.url).hostname}</p>}
          </>
        );
        const border = p.url ? 'border-border' : 'border-dashed border-border';
        return (
          <li key={p.id} id={`p-${p.id}`} className={`relative flex scroll-mt-28 flex-col rounded-lg border ${border} ${focus === p.id ? 'ring-1 ring-primary/60' : ''}`}>
            <ShareButton id={p.id} />
            {p.url ? (
              <a href={p.url} target="_blank" rel="noopener noreferrer" className="group grow rounded-lg p-5 transition-colors hover:bg-surface focus-visible:outline-primary">
                {body}
              </a>
            ) : (
              <div className="group grow p-5">{body}</div>
            )}
            {p.related && (
              <ul aria-label={lang === 'zh' ? '关联项目' : 'Related projects'} className="border-t border-border">
                {p.related.map((item) => (
                  <li key={item.id}>
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="block px-5 py-3 text-sm transition-colors hover:bg-surface focus-visible:outline-primary">
                      <span className="inline-flex items-center gap-2 font-mono font-semibold text-primary">
                        {t(item.name)} <ArrowUpRight size={14} aria-hidden="true" />
                      </span>
                      <span className="mt-1 block leading-6 text-muted">{t(item.desc)}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function ShareButton({ id }: { id: string }) {
  const { lang } = useLang();
  const [done, setDone] = useState(false);
  const url = `https://chunlin.ch/p/${id}${lang === 'zh' ? '?lang=zh' : ''}`;
  return (
    <button
      onClick={() => navigator.clipboard?.writeText(url).then(() => { setDone(true); setTimeout(() => setDone(false), 1500); })}
      className="absolute right-4 top-5 z-10 text-faint transition-colors hover:text-primary"
      aria-label={lang === 'zh' ? '复制分享链接' : 'Copy share link'}
      title={url}
    >
      {done ? <Check size={14} aria-hidden="true" /> : <Link2 size={14} aria-hidden="true" />}
    </button>
  );
}

function CiteButton({ text }: { text: string }) {
  const { t } = useLang();
  const [done, setDone] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard?.writeText(text).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        });
      }}
      className="inline-flex items-center gap-1 text-faint transition-colors hover:text-primary"
    >
      {done ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />} {done ? t(UI.copied) : t(UI.cite)}
    </button>
  );
}

function Publications() {
  const { t, lang } = useLang();
  return (
    <>
      <ol className="divide-y divide-border border-y border-border">
        {profile.publications.map((p, i) => {
          const href = doiUrl(p);
          const citation = `${p.authors} (${p.year}). ${p.title}. ${p.venue}.${p.doi ? ` https://doi.org/${p.doi}` : ''}`;
          return (
            <li key={p.title} className="grid grid-cols-[2.5rem_1fr] gap-x-2 py-5 sm:grid-cols-[3.5rem_1fr]">
              <span className="pt-0.5 font-mono text-xs text-faint tabular-nums">[{i + 1}]</span>
              <div>
                <p className="font-medium leading-snug text-text" lang={p.lang === 'zh' ? 'zh-CN' : 'en'}>
                  {href ? (
                    <a href={href} target="_blank" rel="noopener noreferrer" className="decoration-primary/40 underline-offset-4 hover:text-primary hover:underline">{p.title}</a>
                  ) : p.title}
                </p>
                {'titleEn' in p && p.titleEn && <p className="mt-1 text-sm text-muted" lang="en">{p.titleEn}</p>}
                <p className="mt-1.5 text-sm text-muted">{p.authors} · <span className="italic">{p.venue}</span></p>
                <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs">
                  <span className="text-secondary/90">{p.year}</span>
                  {p.doi && <span className="text-faint">doi:{p.doi}</span>}
                  <CiteButton text={citation} />
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      <h3 className="mb-4 mt-12 font-mono text-sm font-semibold text-text">{t(UI.heading.grants)}</h3>
      <ul className="space-y-3">
        {profile.grants.map((g) => (
          <li key={g.title.en} className="grid grid-cols-[3.5rem_1fr] gap-x-2 text-[15px]">
            <span className={`pt-0.5 font-mono text-xs ${g.role === 'PI' ? 'text-primary' : 'text-faint'}`}>{lang === 'zh' ? (g.role === 'PI' ? '主持' : '参研') : g.role}</span>
            <span>
              <span className="text-text/90">{t(g.title)}</span>
              <span className="block text-sm text-muted">{t(g.funder)}</span>
            </span>
          </li>
        ))}
      </ul>
      <Link to="/research/" className="mt-6 inline-flex items-center gap-2 font-mono text-sm text-primary hover:underline">
        {lang === 'zh' ? '研究与论文详情' : 'Research and publication details'} →
      </Link>
    </>
  );
}

function Teaching() {
  const { t, lang } = useLang();
  return (
    <div className="grid gap-10 md:grid-cols-2 md:gap-12">
      <div>
        <h3 className="mb-4 font-mono text-sm font-semibold text-text">{t(UI.heading.courses)}</h3>
        <ul className="space-y-3">
          {profile.teaching.map((c) => (
            <li key={c.course.en} className="text-[15px]">
              <span className="text-text/90">{t(c.course)}</span>
              <span className="block text-sm text-muted">{t(c.school)} · <span className="font-mono text-xs">{c.years}</span></span>
            </li>
          ))}
        </ul>

        <h3 className="mb-4 mt-10 font-mono text-sm font-semibold text-text">{t(UI.heading.founded)}</h3>
        <ul className="space-y-2 text-[15px] text-muted">
          {profile.mentoring.founded.map((f) => (
            <li key={f.en} className="flex gap-3"><span className="font-mono text-primary/70" aria-hidden="true">›</span>{f[lang]}</li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="mb-4 font-mono text-sm font-semibold text-text">{t(UI.heading.awards)}</h3>
        <ul className="space-y-2.5 text-[15px]">
          {profile.mentoring.awards.map((a) => (
            <li key={a.en} className="flex gap-3">
              <span className={`mt-[3px] shrink-0 font-mono text-[11px] uppercase ${a.level === 'national' ? 'text-secondary' : 'text-faint'}`}>
                {a.level === 'national' ? (lang === 'zh' ? '国家' : 'nat') : (lang === 'zh' ? '省级' : 'prov')}
              </span>
              <span className="text-muted">{a[lang]}</span>
            </li>
          ))}
        </ul>

        <h3 id="timeline" className="mb-4 mt-10 scroll-mt-24 font-mono text-sm font-semibold text-text">{t(UI.heading.timeline)}</h3>
        <ul className="space-y-2.5 text-[15px]">
          {profile.timeline.map((e) => (
            <li key={e.when} className="grid grid-cols-[6.5rem_1fr] gap-x-3">
              <span className="font-mono text-xs leading-6 text-secondary/90">{e.when}</span>
              <span className="text-muted">{e[lang]}</span>
            </li>
          ))}
        </ul>
        <Link to="/teaching/" className="mt-6 inline-flex items-center gap-2 font-mono text-sm text-primary hover:underline">
          {lang === 'zh' ? '教学与实验平台详情' : 'Teaching and lab details'} →
        </Link>
      </div>
    </div>
  );
}

function moveInterestFocus(event: ReactKeyboardEvent<HTMLUListElement>) {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  const links = Array.from(event.currentTarget.querySelectorAll('a'));
  const current = links.indexOf(document.activeElement as HTMLAnchorElement);
  if (!links.length || current < 0) return;
  event.preventDefault();
  const direction = event.key === 'ArrowDown' ? 1 : -1;
  links[(current + direction + links.length) % links.length].focus();
}

type LogEntry = { date: string; tag: string; text: string; url: string; zhText?: boolean };
const TAG_STYLE: Record<string, string> = { site: 'text-accent', 'llm-agents': 'text-primary', 'higher-ed': 'text-secondary' };

function Log() {
  const { t, lang } = useLang();
  const now = useNow();
  const [tag, setTag] = useState('all');
  const entries = useMemo(() => {
    const trackTag = (s: string) => (/higher/i.test(s) ? 'higher-ed' : 'llm-agents');
    const posts = [...(now?.posts ?? []), ...profile.writing].map((w) => ({
      date: w.date, url: w.url, text: w.title, zhText: true,
      tag: trackTag('track' in w ? (w as { track: { en: string } }).track.en : w.url),
    }));
    const notes = profile.log.map((n) => ({ date: n.date, tag: n.tag, text: t(n.msg), url: n.url }));
    const seen = new Set<string>();
    return [...notes, ...posts]
      .filter((e) => { const k = e.url || e.text; if (seen.has(k)) return false; seen.add(k); return true; })
      .sort((a, b) => b.date.localeCompare(a.date)) as LogEntry[];
  }, [now, t]);
  const tags = ['all', ...Array.from(new Set(entries.map((e) => e.tag)))];
  const shown = entries.filter((e) => tag === 'all' || e.tag === tag).slice(0, 8);

  return (
    <>
      <div role="group" aria-label="Filter" className="mb-4 flex flex-wrap gap-2 font-mono text-xs">
        {tags.map((g) => (
          <button key={g} onClick={() => setTag(g)} aria-pressed={tag === g}
            className={`rounded border px-2 py-0.5 transition-colors ${tag === g ? 'border-primary/50 bg-primary/10 text-primary' : 'border-border text-muted hover:text-text'}`}>
            {g === 'all' ? (lang === 'zh' ? '全部' : 'all') : g}
          </button>
        ))}
      </div>
      <ol className="divide-y divide-border border-y border-border font-mono text-[13px]">
        {shown.map((e) => {
          const body = (
            <>
              <span className="text-secondary/90">{shortHash(e.url || e.text)}</span>
              <span className="text-faint tabular-nums">{e.date}</span>
              <span className="min-w-0">
                <span className={`mr-2 ${TAG_STYLE[e.tag] ?? 'text-muted'}`}>({e.tag})</span>
                <span className="font-sans text-[15px] text-text/90 group-hover:text-primary" lang={e.zhText ? 'zh-CN' : undefined}>{e.text}</span>
              </span>
            </>
          );
          const cls = 'group grid grid-cols-[4.5rem_6.5rem_1fr] items-baseline gap-x-3 py-3 max-sm:grid-cols-[4.5rem_1fr] max-sm:[&>*:nth-child(3)]:col-span-2';
          return (
            <li key={e.url || e.text}>
              {e.url ? <a href={e.url} target="_blank" rel="noopener noreferrer" className={cls}>{body}</a> : <div className={cls}>{body}</div>}
            </li>
          );
        })}
      </ol>
      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[13px]">
        <a href="https://blog.chunlin.ch/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
          {t(UI.allPosts)} <ArrowUpRight size={13} aria-hidden="true" />
        </a>
        <Link to="/blog/" className="text-muted hover:text-text">{t(UI.archive)} →</Link>
      </div>

      <h3 className="mb-4 mt-12 font-mono text-sm font-semibold text-text">{t(UI.heading.interests)}</h3>
      <ul aria-label={t(UI.heading.interests)} onKeyDown={moveInterestFocus} className="grid gap-2 sm:grid-cols-3">
        {profile.interests.map((i) => (
          <li key={i.id}>
            <SmartLink href={i.url} className="group flex items-center justify-between gap-2 rounded border border-border px-4 py-3 text-[15px] transition-colors hover:border-primary/40 hover:bg-surface focus-visible:border-primary focus-visible:bg-surface">
              <span className="text-text/90 group-hover:text-primary">{t(i.label)}</span>
              <span className="font-mono text-[11px] text-faint">{i.hint}</span>
            </SmartLink>
          </li>
        ))}
      </ul>
      <p className="mt-3 font-mono text-xs text-faint">{lang === 'zh' ? '彩蛋：按 / 输入 pitch 投一个打席，或 globe 看看我去过哪儿。' : 'Easter eggs: press / and type pitch to take the mound, or globe to see where I\'ve been.'}</p>
    </>
  );
}

function Contact() {
  const { t } = useLang();
  return (
    <div className="rounded-lg border border-border bg-surface/60 p-6 font-mono text-[13px] md:p-8">
      <p className="text-muted"><span className="text-secondary">$</span> mail -s "hello" {profile.email}</p>
      <p className="mt-4 max-w-xl font-sans text-[15px] leading-relaxed text-text/90">{t(UI.contactLine)}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-2 rounded border border-primary/40 bg-primary/10 px-3 py-1.5 text-primary hover:bg-primary/20">
          <Mail size={14} aria-hidden="true" /> {profile.email}
        </a>
        {githubUrl && (
          <a href={githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded border border-border px-3 py-1.5 text-muted hover:text-text">
            <Github size={14} aria-hidden="true" /> {githubUrl.replace('https://', '')}
          </a>
        )}
      </div>
      <div className="mt-8 border-t border-border pt-6">
        <p className="text-muted"><span className="text-secondary">#</span> {t(UI.agentsLine)}</p>
        <div className="mt-3 space-y-1.5 overflow-x-auto whitespace-nowrap text-text/90">
          <p><span className="text-faint">$</span> curl chunlin.ch</p>
          <p><span className="text-faint">$</span> curl "chunlin.ch/api/ask?q=PaperDaily"</p>
          <p><span className="text-faint">$</span> claude mcp add --transport http chunlin https://chunlin.ch/mcp</p>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── page ───────────────────────── */

export default function Home() {
  const { lang, t } = useLang();
  const { id: focus } = useParams();
  const [cmdOpen, setCmdOpen] = useState(false);
  const [boot, setBoot] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest('input, textarea, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === '/' || e.key === ':') { e.preventDefault(); setCmdOpen(true); }
      const n = Number(e.key);
      if (n >= 1 && n <= SECTIONS.length) document.getElementById(SECTIONS[n - 1])?.scrollIntoView({ behavior: 'smooth' });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!focus) return;
    const timer = window.setTimeout(() => document.getElementById(`p-${focus}`)?.scrollIntoView({ block: 'center' }), 300);
    return () => window.clearTimeout(timer);
  }, [focus]);

  const titles = UI.heading;
  return (
    <div className="min-h-screen bg-bg text-text selection:bg-primary/30 selection:text-text">
      <Boot key={boot} replay={boot > 0} />
      <a href="#research" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-14 focus:z-50 focus:rounded focus:bg-primary focus:px-3 focus:py-1 focus:text-bg">{lang === 'zh' ? '跳到正文' : 'Skip to content'}</a>
      <TopBar onCommand={() => setCmdOpen(true)} />
      <StatusBar />
      <main className="mx-auto max-w-5xl px-5 sm:px-8">
        <Hero />
        <div className="space-y-16 pb-16 md:space-y-20">
          <Section id="research" index={1} cmd="cat research.md" title={t(titles.research)}>
            <Research />
            <CurrentResearch lang={lang} heading="h3" />
          </Section>
          <Section id="projects" index={2} cmd="ls ~/projects" title={t(titles.projects)}><Projects focus={focus} /></Section>
          <Section id="publications" index={3} cmd="cat papers.bib" title={t(titles.publications)}><Publications /></Section>
          <Section id="teaching" index={4} cmd="history" title={t(titles.teaching)}>
            <Teaching />
            <TeachingResources lang={lang} heading="h3" />
          </Section>
          <Section id="log" index={5} cmd="git log --oneline" title={t(titles.log)}><Log /></Section>
          <Section id="contact" index={6} cmd="mail" title={t(titles.contact)}><Contact /></Section>
        </div>
      </main>
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-5 py-8 font-mono text-xs text-faint sm:px-8 md:flex-row md:items-center">
          <p className="whitespace-nowrap">© {new Date().getFullYear()} {profile.name.en} · {t(UI.updated)} {profile.updated}</p>
          <p className="flex flex-wrap gap-x-3 gap-y-1">
            <span className="text-muted">{t(UI.agents)}:</span>
            <a href="/llms.txt" className="hover:text-primary">/llms.txt</a>
            <a href="/index.md" className="hover:text-primary">/index.md</a>
            <a href="/profile.json" className="hover:text-primary">/profile.json</a>
            <a href="/mcp" className="hover:text-primary">/mcp</a>
          </p>
          <p className="hidden whitespace-nowrap md:ml-auto md:block">{t(UI.keys)}</p>
        </div>
      </footer>
      <Terminal open={cmdOpen} setOpen={setCmdOpen} onBoot={() => setBoot((b) => b + 1)} />
    </div>
  );
}
