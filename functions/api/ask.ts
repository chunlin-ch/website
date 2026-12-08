// /api/ask — GET ?q=…&lang=… or POST {"q": "...", "lang": "en|zh"}. Answers only from profile.json, with [n] citations.
import { ask, askToText, type AskEnv } from '../../shared/ask';
import { isTerminalClient } from '../../shared/card';

type Ctx = { request: Request; env: AskEnv };
const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type' };

async function handle(request: Request, env: AskEnv, q: unknown, lang: unknown) {
  if (typeof q !== 'string' || !q.trim()) {
    return Response.json({ error: 'missing q', usage: 'GET /api/ask?q=your+question  or  POST {"q": "..."}' }, { status: 400, headers: cors });
  }
  const result = await ask(q, env, typeof lang === 'string' ? lang : null);
  const wantsText = isTerminalClient(request.headers.get('user-agent')) || (request.headers.get('accept') ?? '').startsWith('text/plain');
  if (wantsText) return new Response(askToText(result), { headers: { 'content-type': 'text/plain; charset=utf-8', ...cors } });
  return Response.json(result, { headers: cors });
}

export const onRequestGet = ({ request, env }: Ctx) => {
  const u = new URL(request.url);
  return handle(request, env, u.searchParams.get('q'), u.searchParams.get('lang'));
};

export const onRequestPost = async ({ request, env }: Ctx) => {
  const type = request.headers.get('content-type') ?? '';
  if (type.includes('json')) {
    const body: { q?: unknown; lang?: unknown } | null = await request.json().catch(() => null);
    return handle(request, env, body?.q, body?.lang);
  }
  const form = await request.formData().catch(() => null);
  return handle(request, env, form?.get('q'), form?.get('lang'));
};

export const onRequestOptions = () => new Response(null, { headers: { ...cors, 'access-control-allow-methods': 'GET, POST, OPTIONS' } });
