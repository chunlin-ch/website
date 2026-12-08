export const siteOrigin = 'https://chunlin.ch';

export const pageMetadata = {
    '/': {
        title: 'Chen Chunlin 陈春林 — AI research tools, LLM applications, FinTech teaching',
        description: 'Chen Chunlin (陈春林), Senior Experimentalist at SWUFE, Chengdu. LLM applications, Data Capsules, AI teaching labs. Builder of PaperDaily.',
    },
    '/research/': {
        title: '研究与论文 · 陈春林',
        description: '陈春林的研究方向与部分已发表论文，涉及金融文本分析、AI 实验教学环境与科研工具。',
    },
    '/teaching/': {
        title: '教学与实验平台 · 陈春林',
        description: '陈春林在西南财经大学的《金融科技》《云计算》课程经历，以及用传统机房搭建 AI 实验平台的实践。',
    },
    '/blog/': {
        title: '写作与论文科普 · 陈春林',
        description: '陈春林的写作入口，收录大语言模型、智能体和高等教育的论文解读，以及站内旧文。',
    },
};

export function getPageMetadata(pathname: string) {
    const path = pathname.replace(/\/?$/, '/') as keyof typeof pageMetadata;
    if (!Object.hasOwn(pageMetadata, path)) return;
    const canonical = new URL(siteOrigin);
    canonical.pathname = path;
    return {
        ...pageMetadata[path],
        canonical: canonical.href,
    };
}
