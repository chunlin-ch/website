import { lazy, Suspense, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigationType } from 'react-router-dom';
import Home from './Home';
import BlogList from './BlogList';
import { Research, Teaching } from './AcademicPages';
import { getPageMetadata } from './data/pageMetadata';

const BlogPost = lazy(() => import('./BlogPost'));
const Travel = lazy(() => import('./Travel'));
const TravelLocation = lazy(() => import('./TravelLocation'));
const TravelAdmin = lazy(() => import('./TravelAdmin'));

function RouteMetadata() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();
  const previousPath = useRef(pathname);

  useEffect(() => {
    const changedPage = previousPath.current !== pathname;
    previousPath.current = pathname;
    if (changedPage && navigationType !== 'POP' && !hash) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [pathname, hash, navigationType]);

  useEffect(() => {
    const { title, description, canonical } = getPageMetadata(pathname);
    document.title = title;
    document.documentElement.lang = /^\/(travel(?:\/|$)|blog\/[^/])/.test(pathname) ? 'en' : 'zh-CN';
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonical);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonical);
  }, [pathname]);

  return null;
}

function App() {
  return (
    <Router>
      <RouteMetadata />
      <Suspense fallback={<p role="status" className="p-8 text-sm text-muted">正在加载…</p>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/research" element={<Research />} />
          <Route path="/teaching" element={<Teaching />} />
          <Route path="/blog" element={<BlogList />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/travel" element={<Travel />} />
          <Route path="/travel/admin" element={<TravelAdmin />} />
          <Route path="/travel/:locationId" element={<TravelLocation />} />
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
