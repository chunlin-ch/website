// Grounded Q&A about Chen Chunlin. The model only sees the retrieved profile
// snippets and must cite them as [n]; uncited or out-of-range citations are stripped.
import { search, type Lang } from './profile-index';

export type AskEnv = { AI?: { run: (model: string, input: unknown) => Promise<{ response?: string }> }; ASK_MODEL?: string };
export type AskResult = { q: string; lang: Lang; answer: string; sources: { n: number; title: string; url: string; kind: string }[]; mode: 'llm' | 'extractive' | 'none' };

const DEFAULT_MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
export const hasCJK = (s: string) => /[\u3400-\u9fff]/.test(s);

export async function ask(q: string, env: AskEnv, langHint?: string | null): Promise<AskResult> {
  const question = q.trim().slice(0, 300);
  const lang: Lang = langHint === 'zh' || langHint === 'en' ? langHint : hasCJK(question) ? 'zh' : 'en';
  const hits = search(question, lang, 6);
  const sources = hits.map((h, i) => ({ n: i + 1, title: h.title, url: h.url, kind: h.kind }));
  if (!hits.length) {
    return {
      q: question, lang, sources, mode: 'none',
      answer: lang === 'zh'
        ? '主页上没有这方面的信息。可以问研究方向、项目、论文、课题、教学，或者发邮件到 hi@chunlin.ch。'
        : "That isn't on my homepage. Try research, projects, papers, grants or teaching — or email hi@chunlin.ch.",
    };
  }
  if (env.AI) {
    const context = hits.map((h, i) => `[${i + 1}] (${h.kind}) ${h.title} — ${h.text}`).join('\n');
    const system = lang === 'zh'
      ? '你在陈春林的个人主页上回答访客的问题。只能使用下面编号的资料，不得编造。每个事实后面用 [编号] 标注出处。资料不够就直说主页上没有。用中文，三句以内，第三人称。'
      : "You answer visitors' questions on Chen Chunlin's homepage. Use ONLY the numbered sources below; never invent facts. Put [n] after every fact. If the sources don't answer it, say the homepage doesn't say. English, at most three sentences, third person.";
    try {
      const out = await env.AI.run(env.ASK_MODEL || DEFAULT_MODEL, {
        messages: [
          { role: 'system', content: `${system}\n\n${context}` },
          { role: 'user', content: question },
        ],
        max_tokens: 260,
        temperature: 0.2,
      });
      let answer = (out.response ?? '').trim();
      answer = answer.replace(/\[(\d+)\]/g, (m, n) => (Number(n) >= 1 && Number(n) <= hits.length ? m : ''));
      if (answer && /\[\d+\]/.test(answer)) return { q: question, lang, answer, sources, mode: 'llm' };
    } catch {
      // fall through to the extractive answer
    }
  }
  const top = hits.filter((h) => h.score >= hits[0].score * 0.6).slice(0, 3);
  const clip = (s: string) => {
    const t = s.replace(/\s+/g, ' ').trim();
    if (t.length <= 170) return t;
    const cut = t.slice(0, 170);
    const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('。'), cut.lastIndexOf('；'));
    return end > 60 ? cut.slice(0, end + 1) : cut.slice(0, cut.lastIndexOf(' ') > 60 ? cut.lastIndexOf(' ') : 170) + '…';
  };
  const answer = top.map((h, i) => `${h.title} — ${clip(h.text)} [${i + 1}]`).join('\n');
  return { q: question, lang, answer, sources: sources.slice(0, top.length), mode: 'extractive' };
}

export function askToText(r: AskResult): string {
  const lines = [`> ${r.q}`, '', r.answer, ''];
  for (const s of r.sources) lines.push(`[${s.n}] ${s.title}  ${s.url}`);
  return lines.join('\n') + '\n';
}
