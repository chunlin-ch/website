// Live numbers for the status bar: PaperDaily's counters and the newest explainer.
export type Now = {
  paperdaily: { records: number | null; today: number | null; date: string | null };
  latest: { title: string; url: string; date: string } | null;
  posts: { title: string; url: string; date: string }[];
  fetchedAt: string;
};

const num = (s?: string) => (s ? Number(s.replace(/[,，]/g, '')) : null);

export async function fetchNow(): Promise<Now> {
  const [pd, rss] = await Promise.allSettled([
    fetch('https://paperdaily.org/', { headers: { 'user-agent': 'chunlin.ch status bar' } }).then((r) => r.text()),
    fetch('https://blog.chunlin.ch/rss.xml').then((r) => r.text()),
  ]);
  const out: Now = { paperdaily: { records: null, today: null, date: null }, latest: null, posts: [], fetchedAt: new Date().toISOString() };
  if (pd.status === 'fulfilled') {
    const m = pd.value.match(/([\d,]{6,})\s*条记录\s*·\s*今晨新收录\s*([\d,]+)\s*篇/);
    if (m) out.paperdaily = { records: num(m[1]), today: num(m[2]), date: null };
    const d = pd.value.match(/(\d{4})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日\s*·\s*今日版面/);
    if (d) out.paperdaily.date = `${d[1]}-${d[2].padStart(2, '0')}-${d[3].padStart(2, '0')}`;
  }
  if (rss.status === 'fulfilled') {
    const items = [...rss.value.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 8);
    out.posts = items.map(([, it]) => {
      const tag = (n: string) => (it.match(new RegExp(`<${n}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${n}>`)) ?? [])[1]?.trim() ?? '';
      const date = new Date(tag('pubDate'));
      return { title: tag('title'), url: tag('link'), date: isNaN(+date) ? '' : date.toISOString().slice(0, 10) };
    }).filter((x) => x.title && x.url.startsWith('https://blog.chunlin.ch/'));
    out.latest = out.posts[0] ?? null;
  }
  return out;
}
