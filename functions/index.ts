// GET /  — terminals get an ANSI business card; browsers get the site (with a zh share card when ?lang=zh).
import { renderCard, isTerminalClient } from '../shared/card';

type Ctx = { request: Request; env: { ASSETS: { fetch: (r: Request | string) => Promise<Response> } } };

export const onRequestGet = async ({ request, env }: Ctx) => {
  const url = new URL(request.url);
  const lang = url.searchParams.get('lang') === 'zh' ? 'zh' : 'en';
  if (isTerminalClient(request.headers.get('user-agent'))) {
    const color = url.searchParams.get('color') !== '0';
    return new Response(renderCard(lang, color), {
      headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=300', vary: 'User-Agent' },
    });
  }
  const res = await env.ASSETS.fetch(request);
  if (lang !== 'zh') return withVary(res);
  return withVary(rewriteOg(res, { image: '/og/home-zh.png', title: '陈春林 Chen Chunlin', description: '做 AI 科研工具和实验教学平台，研究大模型如何改变金融、法律与教育。' }));
};

export function withVary(res: Response) {
  const r = new Response(res.body, res);
  r.headers.append('vary', 'User-Agent');
  return r;
}

type Og = { image: string; title: string; description: string; url?: string };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
declare const HTMLRewriter: any;

export function rewriteOg(res: Response, og: Og): Response {
  const abs = (p: string) => (p.startsWith('http') ? p : `https://chunlin.ch${p}`);
  const set = (v: string) => ({ element: (el: { setAttribute: (k: string, v: string) => void }) => el.setAttribute('content', v) });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let rw: any = new HTMLRewriter();
  rw = rw
    .on('meta[property="og:image"]', set(abs(og.image)))
    .on('meta[name="twitter:image"]', set(abs(og.image)))
    .on('meta[property="og:title"]', set(og.title))
    .on('meta[name="twitter:title"]', set(og.title))
    .on('meta[property="og:description"]', set(og.description))
    .on('meta[name="description"]', set(og.description));
  if (og.url) rw = rw.on('meta[property="og:url"]', set(og.url));
  return rw.transform(res);
}
