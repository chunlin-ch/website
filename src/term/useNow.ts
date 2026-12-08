import { useEffect, useState } from 'react';

export type NowData = {
  paperdaily: { records: number | null; today: number | null; date: string | null };
  latest: { title: string; url: string; date: string } | null;
  posts: { title: string; url: string; date: string }[];
};

let cache: Promise<NowData | null> | null = null;
const load = () => (cache ??= fetch('/api/now').then((r) => (r.ok && (r.headers.get('content-type') ?? '').includes('json') ? r.json() : null)).catch(() => null));

/** Live PaperDaily counters + newest explainer from the edge function; null until loaded or when offline. */
export function useNow() {
  const [now, setNow] = useState<NowData | null>(null);
  useEffect(() => {
    let alive = true;
    load().then((d) => alive && setNow(d));
    return () => { alive = false; };
  }, []);
  return now;
}
