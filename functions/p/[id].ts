// /p/<project-id> — share link for one project: the homepage, with that project's own share card.
import { profile } from '../../shared/profile-index';
import { rewriteOg } from '../index';

type Ctx = { request: Request; params: { id: string }; env: { ASSETS: { fetch: (r: Request | string) => Promise<Response> } } };

export const onRequestGet = async ({ request, params, env }: Ctx) => {
  const url = new URL(request.url);
  const lang = url.searchParams.get('lang') === 'zh' ? 'zh' : 'en';
  const project = profile.projects.find((p) => p.id === params.id);
  const res = await env.ASSETS.fetch(new URL('/', url).toString());
  if (!project) return res;
  return rewriteOg(res, {
    image: `/og/${project.id}${lang === 'zh' ? '-zh' : ''}.png`,
    title: `${project.name} · ${lang === 'zh' ? profile.name.zh : profile.name.en}`,
    description: project.desc[lang],
    url: `https://chunlin.ch/p/${project.id}`,
  });
};
