// /mcp — a read-only Model Context Protocol server (Streamable HTTP, stateless, JSON responses).
// Add it to an agent:  claude mcp add --transport http chunlin https://chunlin.ch/mcp
import { profile, search, buildDocs, type Lang } from '../shared/profile-index';
import { ask, type AskEnv } from '../shared/ask';
import { fetchNow } from '../shared/live';

type Rpc = { jsonrpc: '2.0'; id?: string | number | null; method: string; params?: Record<string, unknown> };
const SUPPORTED = ['2025-06-18', '2025-03-26', '2024-11-05'];
const headers = { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type, mcp-protocol-version, mcp-session-id', 'access-control-allow-methods': 'POST, GET, OPTIONS' };
const langOf = (v: unknown): Lang => (v === 'zh' ? 'zh' : 'en');
const langProp = { lang: { type: 'string', enum: ['en', 'zh'], description: 'Answer language (default en).' } };

const TOOLS = [
  { name: 'get_profile', description: 'Who Chen Chunlin (陈春林) is: role, affiliation, bio, research focus, contact.', inputSchema: { type: 'object', properties: { ...langProp } } },
  { name: 'list_projects', description: 'His projects (PaperDaily, Paper Explainers, FieldNotes, …) with status, description and URL.', inputSchema: { type: 'object', properties: { ...langProp } } },
  { name: 'list_publications', description: 'Peer-reviewed publications with venue, year and DOI, plus funded grants.', inputSchema: { type: 'object', properties: { ...langProp } } },
  { name: 'search_profile', description: 'Keyword search across everything on chunlin.ch (research, projects, papers, grants, teaching, awards, posts). Returns citable snippets with URLs.', inputSchema: { type: 'object', required: ['query'], properties: { query: { type: 'string' }, ...langProp } } },
  { name: 'ask', description: 'Ask a question about Chen Chunlin; the answer is grounded in his homepage and cites sources as [n].', inputSchema: { type: 'object', required: ['question'], properties: { question: { type: 'string' }, ...langProp } } },
  { name: 'latest_posts', description: 'Newest paper explainers from blog.chunlin.ch, plus PaperDaily\'s live paper counts.', inputSchema: { type: 'object', properties: { limit: { type: 'number', minimum: 1, maximum: 8 } } } },
];

const text = (v: unknown) => ({ content: [{ type: 'text', text: typeof v === 'string' ? v : JSON.stringify(v, null, 2) }] });

async function callTool(name: string, args: Record<string, unknown>, env: AskEnv) {
  const lang = langOf(args.lang);
  const t = (v: { en: string; zh: string }) => v[lang];
  switch (name) {
    case 'get_profile':
      return text({
        name: profile.name, role: t(profile.role), affiliation: t(profile.affiliation), location: t(profile.location),
        tagline: t(profile.tagline), bio: t(profile.bio), focus: profile.focus, email: profile.email,
        research: profile.research.map((r) => ({ title: t(r.title), description: t(r.desc) })),
        currentResearch: profile.currentResearch.map((topic) => ({
          title: t(topic.title), description: t(topic.desc), collaboration: t(topic.collaboration),
        })),
        teachingResources: profile.teachingResources.map((resource) => ({
          name: t(resource.name), url: resource.url, description: t(resource.desc),
        })),
        links: profile.links.map((l) => l.url), site: profile.site, updated: profile.updated,
      });
    case 'list_projects':
      return text(profile.projects.map((p) => ({
        name: p.name, status: p.status, url: p.url ?? null, description: t(p.desc), share: `https://chunlin.ch/p/${p.id}`,
        ...(p.related && { related: p.related.map((item) => ({ name: t(item.name), description: t(item.desc), url: item.url })) }),
      })));
    case 'list_publications':
      return text({
        publications: profile.publications.map((p) => ({ year: p.year, authors: p.authors, title: p.title, venue: p.venue, doi: 'doi' in p ? p.doi : null })),
        grants: profile.grants.map((g) => ({ role: g.role, funder: t(g.funder), title: t(g.title) })),
      });
    case 'search_profile': {
      const q = String(args.query ?? '');
      const hits = search(q, lang, 8);
      return text(hits.length ? hits.map(({ id, kind, title, text, url }) => ({ id, kind, title, text, url })) : { results: [], hint: buildDocs(lang).map((d) => d.kind).filter((v, i, a) => a.indexOf(v) === i) });
    }
    case 'ask':
      return text(await ask(String(args.question ?? ''), env, args.lang as string | undefined));
    case 'latest_posts': {
      const now = await fetchNow();
      const limit = Math.min(8, Math.max(1, Number(args.limit) || 5));
      return text({ posts: now.posts.slice(0, limit), paperdaily: now.paperdaily });
    }
    default:
      return null;
  }
}

function isRpc(value: unknown): value is Rpc {
  if (typeof value !== 'object' || value === null) return false;
  const msg = value as Partial<Rpc>;
  return msg.jsonrpc === '2.0' && typeof msg.method === 'string'
    && (msg.id == null || typeof msg.id === 'string' || typeof msg.id === 'number');
}

const invalidRequest = { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid Request' } };

async function handle(msg: unknown, env: AskEnv): Promise<object | null> {
  if (!isRpc(msg)) return invalidRequest;
  const reply = (result: unknown) => ({ jsonrpc: '2.0', id: msg.id ?? null, result });
  const fail = (code: number, message: string) => ({ jsonrpc: '2.0', id: msg.id ?? null, error: { code, message } });
  if (msg.id === undefined || msg.id === null) return null; // notification
  switch (msg.method) {
    case 'initialize': {
      const asked = String(msg.params?.protocolVersion ?? '');
      return reply({
        protocolVersion: SUPPORTED.includes(asked) ? asked : SUPPORTED[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: 'chunlin.ch', title: 'Chen Chunlin 陈春林', version: profile.updated },
        instructions: 'Read-only facts about Chen Chunlin (陈春林), Senior Experimentalist at SWUFE. Cite the URLs the tools return.',
      });
    }
    case 'ping':
      return reply({});
    case 'tools/list':
      return reply({ tools: TOOLS });
    case 'tools/call': {
      const name = String(msg.params?.name ?? '');
      const result = await callTool(name, (msg.params?.arguments as Record<string, unknown>) ?? {}, env);
      return result ? reply(result) : fail(-32602, `Unknown tool: ${name}`);
    }
    case 'resources/list':
      return reply({ resources: [] });
    case 'prompts/list':
      return reply({ prompts: [] });
    default:
      return fail(-32601, `Method not found: ${msg.method}`);
  }
}

export const onRequestPost = async ({ request, env }: { request: Request; env: AskEnv }) => {
  let body: unknown;
  try { body = await request.json(); } catch { return new Response(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }), { status: 400, headers }); }
  if (Array.isArray(body)) {
    if (!body.length) return new Response(JSON.stringify(invalidRequest), { headers });
    const out = (await Promise.all(body.map((m) => handle(m, env)))).filter(Boolean);
    return out.length ? new Response(JSON.stringify(out), { headers }) : new Response(null, { status: 202, headers });
  }
  const out = await handle(body, env);
  return out ? new Response(JSON.stringify(out), { headers }) : new Response(null, { status: 202, headers });
};

// No server-initiated stream; a plain GET explains how to connect.
export const onRequestGet = ({ request }: { request: Request }) => {
  if ((request.headers.get('accept') ?? '').includes('text/event-stream')) return new Response(null, { status: 405, headers });
  return new Response(
    [
      'chunlin.ch MCP server (read-only, Streamable HTTP)',
      '',
      'Add to Claude Code:  claude mcp add --transport http chunlin https://chunlin.ch/mcp',
      'Cursor / others:     { "mcpServers": { "chunlin": { "url": "https://chunlin.ch/mcp" } } }',
      '',
      'Tools: ' + TOOLS.map((t) => t.name).join(', '),
      '',
    ].join('\n'),
    { headers: { ...headers, 'content-type': 'text/plain; charset=utf-8' } },
  );
};

export const onRequestOptions = () => new Response(null, { status: 204, headers });
export const onRequestDelete = () => new Response(null, { status: 405, headers });
