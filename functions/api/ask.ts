// /api/ask — GET ?q=…&lang=… or POST {"q": "...", "lang": "en|zh"}. Answers only from profile.json, with [n] citations.
import { ask, askToText, type AskEnv } from '../../shared/ask';
import { isTerminalClient } from '../../shared/card';

type Ctx = { request: Request; env: AskEnv };
const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type' };

async function handle(request: Request, env: AskEnv, q: string | null, lang: string | null) {
  if (!q || !q.trim()) {
    return Response.json({ error: 'missing q', usage: 'GET /api/ask?q=your+question  or  POST {"q": "..."}' }, { status: 400, headers: cors });
  }
  const result = await ask(q, env, lang);
  const wantsText = isTerminalClient(request.headers.get('user-agent')) || (request.headers.get('accept') ?? '').startsWith('text/plain');
  if (wantsText) return new Response(askToText(result), { headers: { 'content-type': 'text/plain; charset=utf-8', ...cors } });
  return Response.json(result, { headers: cors });
}

export const onRequestGet = ({ request, env }: Ctx) => {
  const u = new URL(request.url);
  return handle(request, env, u.searchParams.get('q'), u.searchParams.get('lang'));
};

export const onRequestPost = async ({ request, env }: Ctx) => {
  let body: { q?: string; lang?: string } = {};
  const type = request.headers.get('content-type') ?? '';
  if (type.includes('json')) body = await request.json().catch(() => ({}));
  else { const f = await request.formData().catch(() => null); body = { q: f?.get('q')?.toString(), lang: f?.get('lang')?.toString() }; }
  return handle(request, env, body.q ?? null, body.lang ?? null);
};

export const onRequestOptions = () => new Response(null, { headers: { ...cors, 'access-control-allow-methods': 'GET, POST, OPTIONS' } });
