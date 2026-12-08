import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './Home';

// Only the homepage ships in the first bundle; map/gallery/markdown code loads on demand.
const BlogList = lazy(() => import('./BlogList'));
const BlogPost = lazy(() => import('./BlogPost'));
const Travel = lazy(() => import('./Travel'));
const TravelLocation = lazy(() => import('./TravelLocation'));
const TravelAdmin = lazy(() => import('./TravelAdmin'));

function Loading() {
  return <p role="status" className="p-8 font-mono text-sm text-muted">loading…</p>;
}

function App() {
  return (
    <Router>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/p/:id" element={<Home />} />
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
