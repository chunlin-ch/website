import type { ReactNode } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import logo from './assets/logo.svg';
import { publications } from './data/publications';
import { CurrentResearch, TeachingResources } from './ProfileSections';

function AcademicPage({ command, title, description, children }: {
    command: string;
    title: string;
    description: string;
    children: ReactNode;
}) {
    return (
        <main className="mx-auto min-h-screen max-w-3xl px-6 py-9 sm:px-10 sm:py-16">
            <nav aria-label="学术页面导航" className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-border pb-5 font-mono text-sm">
                <Link to="/" className="inline-flex items-center gap-2 text-muted hover:text-primary">
                    <ArrowLeft size={15} aria-hidden="true" />
                    <img src={logo} alt="Chunlin.ch 首页" className="h-7 md:h-8" />
                </Link>
                <Link to="/research/" className="text-muted hover:text-primary">研究与论文</Link>
                <Link to="/teaching/" className="text-muted hover:text-primary">教学</Link>
            </nav>
            <header className="mb-10 mt-9">
                <p aria-hidden="true" className="mb-4 font-mono text-xs font-bold uppercase tracking-widest text-primary">&gt; {command}</p>
                <h1 className="font-serif text-4xl font-semibold leading-tight sm:text-5xl">{title}</h1>
                <p className="mt-4 text-base leading-8 text-muted sm:text-lg">{description}</p>
            </header>
            {children}
        </main>
    );
}

export function Research() {
    return (
        <AcademicPage command="research --list" title="研究与论文" description="我的研究涉及金融文本分析、实验教学环境与科研工具。">
            <section aria-labelledby="research-topics" className="mb-10">
                <h2 id="research-topics" className="mb-4 text-xl font-semibold">研究方向</h2>
                <dl className="space-y-4 font-mono text-sm leading-7">
                    <div>
                        <dt className="font-semibold">金融文本分析</dt>
                        <dd className="text-muted">如何从公开文本中提取可解释的信息，并检验这些信息与企业和市场表现的关系。</dd>
                    </div>
                    <div>
                        <dt className="font-semibold">实验教学与科研工具</dt>
                        <dd className="text-muted">高校如何为课程提供可复用的计算环境，以及研究者如何发现文献、核查引文。</dd>
                    </div>
                </dl>
            </section>
            <CurrentResearch lang="zh" />
            <section aria-labelledby="publications" className="mt-10">
                <h2 id="publications" className="mb-3 text-xl font-semibold">部分已发表论文</h2>
                <ul className="divide-y divide-border border-y border-border font-mono">
                    {publications.map((publication) => (
                        <li key={publication.doi} className="py-5">
                            <a className="inline-flex items-start gap-2 font-semibold leading-7 hover:text-primary hover:underline" href={publication.href}>
                                <span lang={publication.language}>{publication.title}</span>
                                <ArrowUpRight className="mt-1.5 shrink-0" size={17} aria-hidden="true" />
                            </a>
                            <p lang={publication.language} className="mt-2 text-sm leading-6 text-muted">{publication.author} · {publication.journal}</p>
                            <p className="mt-1 break-words font-mono text-xs leading-6 text-muted">DOI {publication.doi}</p>
                        </li>
                    ))}
                </ul>
            </section>
        </AcademicPage>
    );
}

export function Teaching() {
    return (
        <AcademicPage command="cat teaching.md" title="教学与实验平台" description="在西南财经大学从事实验教学，关注如何让学生在真实的计算环境里做实验。">
            <section aria-labelledby="courses" className="mb-10">
                <h2 id="courses" className="mb-4 text-xl font-semibold">课程经历</h2>
                <dl className="divide-y divide-border border-y border-border font-mono text-sm leading-7">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 py-3">
                        <dt className="font-semibold">金融科技</dt>
                        <dd className="text-muted">金融学院 · 2018–2024</dd>
                    </div>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 py-3">
                        <dt className="font-semibold">云计算</dt>
                        <dd className="text-muted">计算机与人工智能学院 · 2024</dd>
                    </div>
                </dl>
            </section>
            <TeachingResources lang="zh" />
            <section aria-labelledby="teaching-case" className="mt-10 rounded border border-border bg-surface/30 p-5 font-mono">
                <h2 id="teaching-case" className="text-xl font-semibold">用传统机房建设 AI 实验平台</h2>
                <p className="mt-3 text-sm leading-7 text-muted">
                    如何让已有机房承担 AI 实验教学？这项实践利用现有工作站，以 Kubernetes 和 Docker 为课程提供可复用的实验环境，并按需要配置计算资源。
                </p>
                <a className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline" href={publications[0].href}>
                    阅读发表于《实验科学与技术》的论文 <ArrowUpRight size={16} aria-hidden="true" />
                </a>
            </section>
        </AcademicPage>
    );
}
