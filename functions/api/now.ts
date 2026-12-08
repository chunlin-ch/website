// GET /api/now — live status: PaperDaily counters + newest explainer. Cached at the edge for 30 minutes.
import { fetchNow } from '../../shared/live';

declare const caches: { default: { match: (r: Request) => Promise<Response | undefined>; put: (r: Request, res: Response) => Promise<void> } };

export const onRequestGet = async ({ request, waitUntil }: { request: Request; waitUntil: (p: Promise<unknown>) => void }) => {
  const key = new Request(new URL('/api/now', request.url).toString());
  const hit = await caches.default.match(key);
  if (hit) return hit;
  const data = await fetchNow();
  const res = new Response(JSON.stringify(data), {
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=1800', 'access-control-allow-origin': '*' },
  });
  waitUntil(caches.default.put(key, res.clone()));
  return res;
};
