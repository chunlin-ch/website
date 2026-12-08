import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { githubUrl, profile } from '../../shared/profile-index';
import { useLang } from '../i18n';
import { applyTheme, THEMES, type Theme } from './theme';
import { newAtBat, parsePitch, pitchHelp, throwPitch, drawZone, type AtBat } from './pitch';

const Globe = lazy(() => import('./Globe'));

type Line = { id: number; node: ReactNode };
type AskSource = { n: number; title: string; url: string };
type AskReply = { answer: string; sources: AskSource[]; mode: string };

export const SECTIONS = ['research', 'projects', 'publications', 'teaching', 'log', 'contact'] as const;
const ALIAS: Record<string, string> = { papers: 'publications', pubs: 'publications', writing: 'log', blog: 'log', now: 'log', mail: 'contact' };
const OPEN: Partial<Record<string, string>> = {
  blog: 'https://blog.chunlin.ch/', github: githubUrl,
  travel: '/travel', llms: '/llms.txt', mcp: '/mcp',
};
for (const project of profile.projects) {
  if (project.url) OPEN[project.id] = project.url;
  for (const item of project.related ?? []) OPEN[item.id] = item.url;
}
for (const resource of profile.teachingResources) OPEN[resource.id] = resource.url;
const looksLikeQuestion = (s: string) => /[?？]$/.test(s) || /^(what|who|how|why|when|where|does|did|is|are|can|which|tell)\b/i.test(s) || /[\u3400-\u9fff]{4,}/.test(s);

function Cited({ text, sources }: { text: string; sources: AskSource[] }) {
  const parts = text.split(/(\[\d+\])/g);
  return (
    <span className="whitespace-pre-wrap">
      {parts.map((p, i) => {
        const m = p.match(/^\[(\d+)\]$/);
        const s = m && sources.find((x) => x.n === Number(m[1]));
        return s ? <a key={i} href={s.url} target={s.url.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className="text-primary hover:underline">{p}</a> : p;
      })}
    </span>
  );
}

export default function Terminal({ open, setOpen, onBoot }: { open: boolean; setOpen: (v: boolean) => void; onBoot: () => void }) {
  const { lang, setLang } = useLang();
  const zh = lang === 'zh';
  const navigate = useNavigate();
  const [value, setValue] = useState('');
  const [lines, setLines] = useState<Line[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [hIdx, setHIdx] = useState(-1);
  const [busy, setBusy] = useState(false);
  const [game, setGame] = useState<AtBat | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const seq = useRef(0);

  const print = useCallback((node: ReactNode) => setLines((l) => [...l.slice(-60), { id: ++seq.current, node }]), []);

  useEffect(() => { if (open) setTimeout(() => input.current?.focus(), 0); }, [open]);
  useEffect(() => { scroller.current?.scrollTo({ top: scroller.current.scrollHeight }); }, [lines, open]);

  const help = () => print(
    <div className="grid grid-cols-[8.5rem_1fr] gap-x-3 gap-y-0.5 text-muted">
      {([
        ['ask <question>', zh ? '问关于我的问题，答案标出处' : 'ask anything about me — cited answers'],
        ['cd <section>', 'research · projects · papers · teaching · log · contact'],
        ['open <target>', 'paperdaily · read · dslab · standards · education-map · signal-lab · fourier · try · coagent · letters · blog · fieldnotes · github · travel'],
        ['globe', zh ? '字符地球：去过的地方' : 'ASCII globe of where I have been'],
        ['pitch', zh ? '上投手丘，投一个打席' : 'take the mound for one at-bat'],
        ['theme <name>', 'default · amber · green'],
        ['lang <en|zh>', zh ? '切换语言' : 'switch language'],
        ['mcp · curl · llms', zh ? '给 agent 和终端用的接口' : 'interfaces for agents and terminals'],
        ['whoami · boot · clear', ''],
      ] as const).flatMap(([c, d]) => [<span key={c} className="text-text">{c}</span>, <span key={c + '·'}>{d}</span>])}
    </div>,
  );

  const doAsk = useCallback(async (q: string) => {
    setBusy(true);
    print(<span className="text-faint">{zh ? '检索主页…' : 'searching the homepage…'}</span>);
    try {
      const r = await fetch('/api/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q, lang }) });
      if (!r.ok || !(r.headers.get('content-type') ?? '').includes('json')) throw new Error(String(r.status));
      const d: AskReply = await r.json();
      print(
        <div>
          <p className="text-text/90"><Cited text={d.answer} sources={d.sources} /></p>
          {d.sources.length > 0 && (
            <ol className="mt-1.5 space-y-0.5 text-xs text-faint">
              {d.sources.map((s) => (
                <li key={s.n}>[{s.n}] <a href={s.url} target={s.url.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className="hover:text-primary">{s.title}</a></li>
              ))}
            </ol>
          )}
        </div>,
      );
    } catch {
      print(<span className="text-secondary">{zh ? 'ask 暂时不可用（本地预览没有边缘函数）。可以发邮件：' : 'ask is offline here (no edge function in local preview). Email: '}{profile.email}</span>);
    } finally {
      setBusy(false);
    }
  }, [lang, print, zh]);

  const run = useCallback((raw: string) => {
    const line = raw.trim();
    if (!line) return;
    print(<span><span className="text-secondary">{game ? '⚾ ' : '$ '}</span><span className="text-text">{line}</span></span>);
    setHistory((h) => [line, ...h.filter((x) => x !== line)].slice(0, 30));
    setHIdx(-1);

    if (game) {
      if (/^(q|quit|exit|退出)$/i.test(line)) { setGame(null); print(<span className="text-muted">{zh ? '下场休息。' : 'You walk off the mound.'}</span>); return; }
      const p = parsePitch(line);
      if (!p) { print(<span className="text-muted">{pitchHelp(lang)}</span>); return; }
      const res = throwPitch(game, p.type, p.loc, lang);
      print(<div><pre className="leading-[1.15] text-primary/80">{res.zone}</pre><p className={res.over ? 'text-secondary' : 'text-text/90'}>{res.text}</p></div>);
      if (res.over) { setGame(null); print(<span className="text-faint">{zh ? '再来一局：pitch' : 'again? type pitch'}</span>); }
      else setGame(res.state);
      return;
    }

    const [cmdRaw, ...rest] = line.split(/\s+/);
    const cmd = cmdRaw.toLowerCase();
    const arg = rest.join(' ');
    const argL = arg.toLowerCase();
    const jump = (id: string) => { document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); setOpen(false); };

    switch (cmd) {
      case 'help': case 'ls': case '?': help(); return;
      case 'clear': setLines([]); return;
      case 'exit': case 'q': setOpen(false); return;
      case 'top': window.scrollTo({ top: 0, behavior: 'smooth' }); setOpen(false); return;
      case 'ask': if (arg) doAsk(arg); else print(<span className="text-muted">{zh ? '用法：ask 你做过哪些 GPU 相关的工作？' : 'usage: ask what has he built for AI teaching?'}</span>); return;
      case 'cd': {
        const t = ALIAS[argL] ?? argL;
        if ((SECTIONS as readonly string[]).includes(t)) jump(t); else if (t === '~' || t === '') jump('top'); else print(<span className="text-secondary">cd: no such section: {arg}</span>);
        return;
      }
      case 'open': {
        const u = OPEN[argL];
        if (!u) print(<span className="text-secondary">open: unknown target: {arg || '?'}</span>);
        else if (u.startsWith('/') && !u.includes('.') && u !== '/mcp') { navigate(u); setOpen(false); }
        else window.open(u, '_blank', 'noopener,noreferrer');
        return;
      }
      case 'lang':
        if (argL === 'en' || argL === 'zh') { setLang(argL); print(<span className="text-muted">lang → {argL}</span>); } else print(<span className="text-muted">lang: en | zh</span>);
        return;
      case 'theme': {
        const t = (argL || 'default') as Theme;
        if ((THEMES as readonly string[]).includes(t)) { applyTheme(t); print(<span className="text-muted">theme → {t}{t !== 'default' ? (zh ? '（CRT 荧光屏）' : ' (CRT phosphor)') : ''}</span>); }
        else print(<span className="text-muted">theme: {THEMES.join(' | ')}</span>);
        return;
      }
      case 'pitch': case 'baseball': case '投球':
        setGame(newAtBat());
        print(<div><pre className="leading-[1.15] text-primary/80">{drawZone(null)}</pre><p className="text-muted">{pitchHelp(lang)}</p></div>);
        return;
      case 'globe': case 'map': case 'travel':
        print(<Suspense fallback={<span className="text-faint">loading globe…</span>}><Globe /></Suspense>);
        return;
      case 'whoami':
        print(<div><p className="text-text">{zh ? `${profile.name.zh} · ${profile.name.en}` : `${profile.name.en} · ${profile.name.zh}`}</p><p className="text-muted">{profile.role[lang]}</p><p className="text-muted">{profile.tagline[lang]}</p></div>);
        return;
      case 'boot': setOpen(false); onBoot(); return;
      case 'mcp':
        print(<div className="text-muted"><p>{zh ? '把这个主页接进你的 agent：' : 'Plug this homepage into your agent:'}</p><p className="text-text">claude mcp add --transport http chunlin https://chunlin.ch/mcp</p><p className="text-xs">tools: get_profile · list_projects · list_publications · search_profile · ask · latest_posts</p></div>);
        return;
      case 'curl':
        print(<div className="text-muted"><p className="text-text">curl chunlin.ch</p><p>{zh ? '在你自己的终端里试试，会收到一张彩色名片。' : 'Try it in your own terminal for a colour business card.'}</p><p className="text-text">curl "chunlin.ch/api/ask?q=PaperDaily"</p></div>);
        return;
      case 'llms': case 'cat': window.open('/llms.txt', '_blank'); return;
      case 'sudo': print(<span className="text-secondary">{zh ? '想得美。' : 'nice try.'}</span>); return;
      case 'rm': print(<span className="text-secondary">{zh ? '这里只读。' : 'read-only filesystem.'}</span>); return;
      default:
        if ((SECTIONS as readonly string[]).includes(cmd) || ALIAS[cmd]) { jump(ALIAS[cmd] ?? cmd); return; }
        if (OPEN[cmd] && !['llms', 'mcp'].includes(cmd)) { run(`open ${cmd}`); return; }
        if (looksLikeQuestion(line)) { doAsk(line); return; }
        print(<span className="text-secondary">{zh ? `找不到命令：${cmd}。输入 help，或者直接提问。` : `command not found: ${cmd}. Type help, or just ask a question.`}</span>);
    }
  }, [game, print, zh, lang, setOpen, doAsk, navigate, setLang, onBoot]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!open) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-primary/30 bg-raised/95 shadow-[0_-12px_40px_rgb(0_0_0/0.45)] backdrop-blur-md" role="dialog" aria-label="Command line">
      <div className="mx-auto max-w-5xl px-5 font-mono text-[13px] sm:px-8">
        <div ref={scroller} className="max-h-[55vh] space-y-2 overflow-y-auto pt-3" aria-live="polite">
          {lines.length === 0 && (
            <p className="text-xs text-muted">
              {zh ? '输入 help 查看命令，或者直接提问，例如：' : 'type help, or just ask — e.g. '}
              <button className="text-primary hover:underline" onClick={() => run(zh ? 'ask PaperDaily 是什么？' : 'ask what is PaperDaily?')}>{zh ? 'PaperDaily 是什么？' : 'what is PaperDaily?'}</button>
              {' · '}<button className="text-primary hover:underline" onClick={() => run('globe')}>globe</button>
              {' · '}<button className="text-primary hover:underline" onClick={() => run('pitch')}>pitch</button>
              {' · '}<button className="text-primary hover:underline" onClick={() => run('theme amber')}>theme amber</button>
            </p>
          )}
          {lines.map((l) => <div key={l.id}>{l.node}</div>)}
        </div>
        <form className="py-3" onSubmit={(e) => { e.preventDefault(); if (!busy) { run(value); setValue(''); } }}>
          <label className="flex items-center gap-2">
            <span className="shrink-0 text-secondary">{game ? (zh ? '投手丘 ⚾' : 'mound ⚾') : 'chunlin@ch:~$'}</span>
            <input
              ref={input}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setOpen(false);
                if (e.key === 'ArrowUp' && history.length) { e.preventDefault(); const i = Math.min(history.length - 1, hIdx + 1); setHIdx(i); setValue(history[i]); }
                if (e.key === 'ArrowDown') { e.preventDefault(); const i = hIdx - 1; setHIdx(Math.max(-1, i)); setValue(i >= 0 ? history[i] : ''); }
              }}
              className="min-w-0 flex-1 bg-transparent text-text caret-primary outline-none placeholder:text-faint"
              placeholder={busy ? '…' : game ? 's 9' : 'help'}
              aria-label="Command"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
            />
            <button type="button" onClick={() => setOpen(false)} className="text-[11px] text-faint hover:text-text">esc</button>
          </label>
        </form>
      </div>
    </div>
  );
}
