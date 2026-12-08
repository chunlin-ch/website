import { ArrowUpRight, Mail } from 'lucide-react';
import profile from './content/profile.json';
import type { Lang } from './i18n';

type ProfileSectionProps = { lang: Lang; heading?: 'h2' | 'h3' };

export function CurrentResearch({ lang, heading: Heading = 'h2' }: ProfileSectionProps) {
  const zh = lang === 'zh';
  const subject = encodeURIComponent(zh ? '研究合作' : 'Research collaboration');

  return (
    <section id="current-research" aria-labelledby="current-research-heading" className="mt-10 scroll-mt-28">
      <Heading id="current-research-heading" className="mb-4 font-mono text-base font-semibold text-text">
        {zh ? '正在做的研究 · 邀请合作' : 'Current research · Open to collaboration'}
      </Heading>
      <ul className="divide-y divide-border border-y border-border">
        {profile.currentResearch.map((topic) => (
          <li key={topic.id} className="py-4">
            <p className="text-[15px] font-semibold text-text">{topic.title[lang]}</p>
            <p className="mt-2 text-sm leading-7 text-muted">{topic.desc[lang]}</p>
            <p className="mt-2 text-sm leading-6 text-muted">
              <span className="font-mono text-primary">{zh ? '合作方向' : 'Collaboration'}</span>
              {' · '}{topic.collaboration[lang]}
            </p>
          </li>
        ))}
      </ul>
      <a
        href={`mailto:${profile.email}?subject=${subject}`}
        className="mt-4 inline-flex items-center gap-2 font-mono text-sm text-primary hover:underline"
      >
        <Mail size={15} aria-hidden="true" />
        {zh ? '发邮件聊合作' : 'Email about collaboration'}
      </a>
    </section>
  );
}

export function TeachingResources({ lang, heading: Heading = 'h2' }: ProfileSectionProps) {
  return (
    <section aria-labelledby="teaching-resources-heading" className="mt-10">
      <Heading id="teaching-resources-heading" className="mb-4 font-mono text-base font-semibold text-text">
        {lang === 'zh' ? '教学与数据资源' : 'Teaching and data resources'}
      </Heading>
      <ul className="grid gap-3 sm:grid-cols-2">
        {profile.teachingResources.map((resource) => (
          <li key={resource.id}>
            <a href={resource.url} className="group block h-full rounded border border-border p-4 transition-colors hover:border-primary/40 hover:bg-surface">
              <span className="flex items-start gap-2 text-sm font-semibold leading-6 text-text group-hover:text-primary">
                {resource.name[lang]} <ArrowUpRight className="mt-1 shrink-0" size={15} aria-hidden="true" />
              </span>
              <span className="mt-2 block text-sm leading-7 text-muted">{resource.desc[lang]}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
