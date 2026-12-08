import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

export type Lang = 'en' | 'zh';
type Bi = { en: string; zh: string };

const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (v: Bi | string) => string }>({
  lang: 'en',
  setLang: () => {},
  t: (v) => (typeof v === 'string' ? v : v.en),
});

function initialLang(): Lang {
  if (typeof window === 'undefined') return 'en';
  const q = new URLSearchParams(window.location.search).get('lang');
  if (q === 'zh' || q === 'en') return q;
  const saved = window.localStorage.getItem('lang');
  return saved === 'zh' ? 'zh' : 'en'; // English by default
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  }, [lang]);
  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    window.localStorage.setItem('lang', l);
  }, []);
  const t = useCallback((v: Bi | string) => (typeof v === 'string' ? v : v[lang] ?? v.en), [lang]);
  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useLang = () => useContext(LangContext);

