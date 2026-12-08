import profile from '../content/profile.json';
import { useLang } from '../i18n';
import { useNow } from './useNow';

/** A one-line live strip: PaperDaily's counters and today's explainer. Falls back to the last known post. */
export default function StatusBar() {
  const { lang } = useLang();
  const now = useNow();
  const pd = now?.paperdaily;
  const latest = now?.latest ?? { title: profile.writing[0].title, url: profile.writing[0].url, date: profile.writing[0].date };
  const fmt = (n: number) => n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US');
  return (
    <div className="border-b border-border/70 bg-surface/40">
      <div className="mx-auto flex max-w-5xl items-center gap-x-5 overflow-hidden whitespace-nowrap px-5 py-1.5 font-mono text-[12px] text-muted sm:px-8">
        <span className="flex shrink-0 items-center gap-1.5">
          <span className={`h-1.5 w-1.5 rounded-full ${now ? 'animate-pulse bg-primary' : 'bg-faint'}`} aria-hidden="true" />
          <span className="text-faint">{now ? 'live' : 'cached'}</span>
        </span>
        {pd?.records ? (
          <a href="https://paperdaily.org/" target="_blank" rel="noopener noreferrer" className="shrink-0 hover:text-primary">
            paperdaily <span className="text-text/90 tabular-nums">{fmt(pd.records)}</span> {lang === 'zh' ? '条记录' : 'records'}
            {pd.today ? <> · <span className="text-primary tabular-nums">+{fmt(pd.today)}</span> {lang === 'zh' ? '今晨新收录' : 'this morning'}</> : null}
          </a>
        ) : null}
        <a href={latest.url} target="_blank" rel="noopener noreferrer" className="min-w-0 truncate hover:text-primary">
          <span className="text-secondary/90">{lang === 'zh' ? '最新科普' : 'latest'}</span> <span lang="zh-CN" className="text-text/80">{latest.title}</span>
        </a>
      </div>
    </div>
  );
}
