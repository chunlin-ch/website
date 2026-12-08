import { Github, Mail, ArrowUpRight, Database, MapPin, Camera, CircleDot, BookOpen } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useState, useCallback } from 'react';
import type { KeyboardEvent } from 'react';
import logoIcon from './assets/logo-icon.svg';

const INTERESTS = [
    {
        label: 'Travel & Photography',
        hint: '→ gallery',
        icon: 'camera' as const,
        href: '/travel',
        external: false,
    },
    {
        label: 'Baseball',
        suffix: '(Pitcher)',
        hint: '小红书',
        icon: 'baseball' as const,
        href: 'https://www.xiaohongshu.com/user/profile/62d1a1da000000001501fd57',
        external: true,
    },
    {
        label: 'History Research',
        suffix: '(Humanities)',
        hint: '西欧现场志',
        icon: 'book' as const,
        href: 'https://eu.chunlin.ch/walk/douro/',
        external: true,
    },
];

const PROJECTS = [
    {
        name: 'PaperDaily 知新',
        status: 'live',
        desc: '发现新论文、订阅个性化日报，从带引文的问答回到文献原文。',
        href: 'https://paperdaily.org/',
    },
    {
        name: '西欧现场志',
        status: 'live',
        desc: '在线书与互动地图。从杜罗河谷出发，沿一瓶波特酒追溯产地。',
        href: 'https://eu.chunlin.ch/walk/douro/',
    },
];

function Home() {
    const navigate = useNavigate();
    const sections = [
        { id: 'about', label: '关于' },
        { id: 'research', label: '研究' },
        { id: 'projects', label: '项目' },
        { id: 'timeline', label: '经历' },
        { id: 'blog', label: '写作', href: '/blog/' },
    ];

    return (
        <div className="min-h-screen bg-bg text-text font-sans selection:bg-primary selection:text-bg">
            <div className="max-w-6xl mx-auto px-6 py-12 md:py-24 grid md:grid-cols-[300px_minmax(0,1fr)] gap-12 lg:gap-24">

                {/* Left Column: Fixed Profile (Sticky on Desktop) */}
                <header className="md:sticky md:top-24 h-fit space-y-8">
                    <div className="space-y-4">
                        <div className="w-24 h-24 rounded-full bg-surface/50 border border-border flex items-center justify-center text-3xl font-serif text-primary shadow-lg shadow-black/20">
                            <img src={logoIcon} alt="Logo" className="w-[84px] h-[84px] ml-1" />
                        </div>
                        <div>
                            <h1 className="text-4xl font-serif font-bold tracking-tight mb-2" lang="en">Chen Chunlin</h1>
                            <div className="text-lg text-secondary font-medium">陈春林</div>
                        </div>
                        <p className="text-muted leading-relaxed">
                            西南财经大学高级实验师
                        </p>
                        <div className="flex flex-wrap gap-2 text-sm text-primary/80">
                            <span className="flex items-center gap-1"><MapPin size={14} /> Chengdu, China</span>
                            <span className="flex items-center gap-1"><Database size={14} /> Jiusan Society</span>
                        </div>
                    </div>

                    <nav aria-label="主导航" className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-sm md:block md:space-y-2 md:font-sans md:text-base">
                        {sections.map((section) => (
                            section.href ? (
                                <Link key={section.id} to={section.href} className="block text-muted hover:text-primary transition-colors py-2 md:py-1">
                                    {section.label}
                                </Link>
                            ) : (
                                <a key={section.id} href={`#${section.id}`} className="block text-muted hover:text-primary transition-colors py-2 md:py-1">
                                    {section.label}
                                </a>
                            )
                        ))}
                    </nav>

                    <div className="flex gap-4 pt-4 border-t border-border">
                        <a href="https://github.com/chunlin-ch" className="text-muted hover:text-white transition-colors" aria-label="GitHub">
                            <Github size={20} />
                        </a>
                        <a href="mailto:hi@chunlin.ch" className="text-muted hover:text-white transition-colors" aria-label="Email">
                            <Mail size={20} />
                        </a>
                    </div>
                </header>

                {/* Right Column: Scrollable Content */}
                <main className="space-y-24">

                    {/* About Section */}
                    <section id="about" className="space-y-6">
                        <h2 className="text-xs font-bold tracking-widest text-primary uppercase font-mono">&gt; whoami</h2>
                        <div className="prose prose-invert max-w-none text-lg leading-relaxed font-serif text-text/90 space-y-4">
                            <p>
                                <span className="font-bold text-white">我做科研工具和实验教学平台，也用文本与数据研究金融问题。</span>
                            </p>
                            <div className="font-mono text-sm text-muted pt-4 border-l-2 border-primary pl-4">
                                <span className="text-secondary">Current_Focus</span> = <span className="text-primary">["科研工具", "金融文本", "实验教学"]</span>;
                            </div>
                        </div>
                    </section>

                    {/* Research Section */}
                    <section id="research" className="space-y-8">
                        <h2 className="text-xs font-bold tracking-widest text-primary uppercase font-mono">&gt; research --list</h2>
                        <div className="grid gap-4">
                            {[
                                { id: "01", key: "FinTech", val: "用公开文本研究金融问题" },
                                { id: "02", key: "Research_Tools", val: "论文发现、检索与引文核查" },
                                { id: "03", key: "AI_Labs", val: "高校实验教学与计算环境" }
                            ].map((item) => (
                                <div key={item.id} className="group flex flex-wrap items-baseline gap-x-4 gap-y-1 p-4 bg-surface/30 rounded border border-border/50 hover:border-primary/50 transition-colors font-mono text-sm">
                                    <span className="text-muted/50 select-none" aria-hidden="true">{item.id}</span>
                                    <span className="text-primary font-bold min-w-[118px]">{item.key}</span>
                                    <span className="text-muted group-hover:text-text transition-colors">
                                        <span className="text-muted/50 mr-2">=&gt;</span>
                                        "{item.val}"
                                    </span>
                                </div>
                            ))}
                        </div>
                        <Link to="/research/" className="inline-flex items-center gap-2 font-mono text-sm text-muted hover:text-primary hover:underline">
                            <span className="text-primary" aria-hidden="true">&gt;</span> 查看论文 <span aria-hidden="true">→</span>
                        </Link>
                    </section>

                    {/* Projects Section */}
                    <section id="projects" className="space-y-8">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 className="text-xs font-bold tracking-widest text-primary uppercase font-mono">&gt; projects --all</h2>
                            <a href="https://github.com/chunlin-ch" className="text-xs font-mono text-muted hover:text-primary flex items-center gap-1">
                                ~/github/chunlin-ch <ArrowUpRight size={12} />
                            </a>
                        </div>

                        <div className="grid sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 gap-4">
                            {PROJECTS.map((project) => (
                                <a key={project.name} href={project.href} className="block p-5 bg-surface/20 rounded border border-border hover:bg-surface hover:border-primary/30 transition-all font-mono">
                                    <div className="flex justify-between items-center gap-2 mb-3">
                                        <h3 className="font-bold text-lg text-text">{project.name}</h3>
                                        <div className="flex shrink-0 items-center gap-2">
                                            <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]" aria-hidden="true"></span>
                                            <span className="text-xs text-muted uppercase">[{project.status}]</span>
                                        </div>
                                    </div>
                                    <p className="text-sm text-muted leading-relaxed">// {project.desc}</p>
                                </a>
                            ))}
                        </div>
                    </section>

                    {/* Experience / Hobbies */}
                    <section id="timeline" className="space-y-12">
                        <div className="space-y-6">
                            <h2 className="text-xs font-bold tracking-widest text-primary uppercase font-mono">&gt; history | tail -n 5</h2>
                            <ul className="space-y-6 font-mono text-sm">
                                <li className="flex gap-4">
                                    <div className="text-secondary">[2024]</div>
                                    <div>
                                        <p className="font-bold text-text">课程 · 云计算</p>
                                        <p className="text-muted text-xs">计算机与人工智能学院</p>
                                    </div>
                                </li>
                                <li className="flex gap-4">
                                    <div className="text-secondary">[2023]</div>
                                    <div>
                                        <p className="font-bold text-text">指导学生获全国大学生电子商务「三创赛」国赛一等奖</p>
                                    </div>
                                </li>
                                <li className="flex gap-4">
                                    <div className="text-secondary">[2018]</div>
                                    <div>
                                        <p className="font-bold text-text">课程 · 金融科技</p>
                                        <p className="text-muted text-xs">金融学院 · 2018–2024</p>
                                    </div>
                                </li>
                            </ul>
                            <Link to="/teaching/" className="inline-flex items-center gap-2 font-mono text-sm text-muted hover:text-primary hover:underline">
                                <span className="text-primary" aria-hidden="true">&gt;</span> 教学与实验平台 <span aria-hidden="true">→</span>
                            </Link>
                        </div>

                        <InterestsSelector navigate={navigate} />
                    </section>

                    <footer className="pt-24 pb-12 text-sm text-muted border-t border-border">
                        <p>
                            © {new Date().getFullYear()} Chen Chunlin. <br />
                            Built with React, Tailwind & Cloudflare.
                        </p>
                    </footer>
                </main>
            </div>
        </div>
    );
}

// Terminal-style keyboard selector for interests
function InterestsSelector({ navigate }: { navigate: (path: string) => void }) {
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [isActive, setIsActive] = useState(false);

    const handleSelect = useCallback((index: number) => {
        const item = INTERESTS[index];
        if (item.external) {
            window.open(item.href, '_blank', 'noopener,noreferrer');
        } else {
            navigate(item.href);
        }
    }, [navigate]);

    const handleKeyDown = useCallback((e: KeyboardEvent) => {
        if (e.target !== e.currentTarget) return;
        switch (e.key) {
            case 'ArrowUp':
                e.preventDefault();
                setSelectedIndex(prev => (prev - 1 + INTERESTS.length) % INTERESTS.length);
                break;
            case 'ArrowDown':
                e.preventDefault();
                setSelectedIndex(prev => (prev + 1) % INTERESTS.length);
                break;
            case 'Enter':
                e.preventDefault();
                handleSelect(selectedIndex);
                break;
        }
    }, [selectedIndex, handleSelect]);

    const IconMap = { camera: Camera, baseball: CircleDot, book: BookOpen };

    return (
        <div className="space-y-6">
            <h2 className="text-xs font-bold tracking-widest text-primary uppercase font-mono">&gt; cat interests.txt</h2>
            <div
                className={`font-mono text-sm bg-surface/30 p-4 rounded border transition-colors ${isActive ? 'border-primary/50' : 'border-border'}`}
                tabIndex={0}
                aria-label="兴趣选择器"
                onKeyDown={handleKeyDown}
                onFocus={() => setIsActive(true)}
                onBlur={() => setIsActive(false)}
                onClick={() => setIsActive(true)}
            >
                <span className="text-secondary">user@chunlin.ch:~$</span> select hobby<br />
                <div className="pt-3 space-y-1 sm:pl-2">
                    {INTERESTS.map((item, index) => {
                        const isSelected = selectedIndex === index;
                        const IconComponent = IconMap[item.icon];
                        return (
                            <button
                                key={index}
                                className={`w-full flex items-center gap-2 px-2 py-1.5 rounded transition-all text-left cursor-pointer ${isSelected
                                    ? 'bg-primary/10 text-primary'
                                    : 'text-muted hover:text-text hover:bg-white/5'
                                    }`}
                                onMouseEnter={() => setSelectedIndex(index)}
                                onClick={(e) => { e.stopPropagation(); handleSelect(index); }}
                            >
                                {/* Cursor */}
                                <span className={`w-4 text-primary font-bold ${isSelected ? 'opacity-100' : 'opacity-0'}`}>
                                    ❯
                                </span>
                                {/* Icon */}
                                <IconComponent size={14} className={isSelected ? 'text-primary' : 'text-secondary'} />
                                {/* Label */}
                                <span className="min-w-0">
                                    {index + 1}. <span className={`font-bold ${isSelected ? 'text-primary' : 'text-text'}`}>{item.label}</span>
                                    {item.suffix && <span className={isSelected ? 'text-primary/70' : 'text-muted'}> {item.suffix}</span>}
                                </span>
                                {/* Hint */}
                                <span className={`text-xs ml-auto shrink-0 flex items-center gap-1 ${isSelected ? 'text-primary/70' : 'text-muted/70'}`}>
                                    {item.hint}
                                    {item.external && <ArrowUpRight size={10} />}
                                </span>
                            </button>
                        );
                    })}
                </div>
                {/* Keyboard hint */}
                <div className={`mt-3 pt-2 border-t border-border/50 text-xs transition-colors ${isActive ? 'text-muted' : 'text-muted/70'}`}>
                    <span className="text-secondary/60">hint:</span> [↑/↓ 选择 · ↵ 进入]
                    {isActive && <span className="animate-pulse text-primary ml-2">●</span>}
                </div>
            </div>
        </div>
    );
}

export default Home;
