export const siteOrigin = 'https://chunlin.ch';

export const pageMetadata = {
    '/': {
        title: '陈春林 · Chunlin Chen',
        description: '陈春林，西南财经大学高级实验师。这里有知新 PaperDaily、研究与论文、实验教学实践和《西欧现场志》。',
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
    const canonical = new URL(siteOrigin);
    canonical.pathname = path;
    return {
        ...(pageMetadata[path] ?? pageMetadata['/']),
        canonical: canonical.href,
    };
}
