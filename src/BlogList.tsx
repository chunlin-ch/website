import { Link, useSearchParams } from 'react-router-dom';
import postsData from './data/posts.json';
import { ArrowLeft, ArrowUpRight, X } from 'lucide-react';
import logo from './assets/logo.svg';

const featuredArticles = [
    {
        label: '高等教育',
        title: '为什么学生宁愿看 PDF，也不愿和 AI 聊天？',
        href: 'https://blog.chunlin.ch/posts/2026-11-26-higher-ed/',
    },
    {
        label: 'LLM 与智能体',
        title: 'AI 智能体能怎样参与文化分析？',
        href: 'https://blog.chunlin.ch/posts/2026-11-20-llm-agent/',
    },
];

function BlogList() {
    const [searchParams, setSearchParams] = useSearchParams();
    const activeTag = searchParams.get('tag');

    // Collect all unique tags
    const allTags = [...new Set(postsData.flatMap(post => post.tags))].sort();

    // Filter posts by tag if one is selected
    const filteredPosts = activeTag
        ? postsData.filter(post => post.tags.some(t => t.toLowerCase() === activeTag.toLowerCase()))
        : postsData;

    const handleTagClick = (tag: string) => {
        if (activeTag?.toLowerCase() === tag.toLowerCase()) {
            setSearchParams({});
        } else {
            setSearchParams({ tag: tag.toLowerCase() });
        }
    };

    const clearFilter = () => setSearchParams({});

    return (
        <div className="min-h-screen bg-bg text-text font-sans flex flex-col items-center py-12 px-6">
            <div className="w-full max-w-2xl">
                <div className="mb-12">
                    <Link to="/" className="inline-flex items-center text-muted hover:text-primary mb-6 transition-colors group">
                        <ArrowLeft size={16} className="mr-3 group-hover:-translate-x-1 transition-transform" />
                        <img src={logo} alt="Chunlin.ch" className="h-[28px] md:h-[32px]" />
                    </Link>
                    <p aria-hidden="true" className="mb-4 font-mono text-xs font-bold uppercase tracking-widest text-primary">&gt; ls ~/writing</p>
                    <h1 className="text-4xl font-serif font-bold text-text">写作</h1>
                </div>

                <section aria-labelledby="featured-writing" className="mb-10 rounded border border-border bg-surface/30 p-5 font-mono">
                    <h2 id="featured-writing" className="text-xl font-semibold">Chunlin 的论文科普</h2>
                    <p className="mt-3 text-sm leading-7 text-muted">
                        从新论文中选出值得展开的问题，围绕大语言模型、智能体与高等教育做解读，文末附原始文献。
                    </p>
                    <ul className="my-5 divide-y divide-border border-y border-border">
                        {featuredArticles.map((article) => (
                            <li key={article.href} className="py-3">
                                <p className="mb-1 text-xs text-muted">{article.label}</p>
                                <a className="inline-flex items-start gap-2 text-sm leading-6 hover:text-primary hover:underline" href={article.href}>
                                    {article.title} <ArrowUpRight className="mt-1 shrink-0" size={15} aria-hidden="true" />
                                </a>
                            </li>
                        ))}
                    </ul>
                    <a className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline" href="https://blog.chunlin.ch/">
                        查看全部论文科普 <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                </section>

                <h2 className="mb-4 text-xl font-semibold">站内旧文</h2>
                <div className="mb-8 space-y-3">
                    <div className="flex flex-wrap gap-2">
                        {allTags.map(tag => (
                            <button
                                key={tag}
                                onClick={() => handleTagClick(tag)}
                                className={`text-xs px-3 py-1.5 rounded-full border transition-all cursor-pointer ${activeTag?.toLowerCase() === tag.toLowerCase()
                                    ? 'bg-primary/20 text-primary border-primary/50'
                                    : 'bg-white/5 text-muted border-white/10 hover:text-primary hover:border-primary/30'
                                    }`}
                            >
                                #{tag}
                            </button>
                        ))}
                    </div>
                    {activeTag && (
                        <button
                            onClick={clearFilter}
                            className="inline-flex items-center gap-1 text-xs text-muted hover:text-primary transition-colors cursor-pointer"
                        >
                            <X size={12} />
                            清除筛选 · {filteredPosts.length} / {postsData.length} 篇
                        </button>
                    )}
                </div>

                <div className="space-y-8">
                    {filteredPosts.length === 0 ? (
                        <div className="text-center py-16 text-muted">
                            <p className="text-lg mb-2">没有标签为「{activeTag}」的文章</p>
                            <button onClick={clearFilter} className="text-primary hover:underline cursor-pointer">
                                查看全部旧文
                            </button>
                        </div>
                    ) : (
                        filteredPosts.map((post) => (
                            <Link to={`/blog/${post.slug}`} key={post.slug} aria-labelledby={`post-${post.slug}`} className="block group">
                                <article className="p-6 bg-surface/30 rounded-lg border border-border hover:bg-surface hover:border-primary/50 transition-all">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 id={`post-${post.slug}`} className="text-xl font-bold font-serif group-hover:text-primary transition-colors">{post.title}</h3>
                                        <span className="text-xs text-muted font-mono">{post.date}</span>
                                    </div>
                                    <p className="text-muted mb-4">{post.description}</p>
                                    <div className="flex gap-2">
                                        {post.tags.map(tag => (
                                            <span key={tag} className={`text-xs px-2 py-1 rounded-full border ${activeTag?.toLowerCase() === tag.toLowerCase()
                                                ? 'bg-primary/20 text-primary border-primary/50'
                                                : 'bg-white/5 text-primary/80 border-white/5'
                                                }`}>
                                                #{tag}
                                            </span>
                                        ))}
                                    </div>
                                </article>
                            </Link>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}

export default BlogList;
