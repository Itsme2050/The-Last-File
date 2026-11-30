import Home from './pages/Home.jsx';
import NotFound from './pages/NotFound.jsx';
import Film from './components/Film.jsx';

/**
 * No router on purpose: the 404 page must work for ANY path, and it must keep
 * the HTTP status the server sent. A client-side router would either 404 the
 * homepage or force a redirect, which the brief forbids.
 */
export default function App() {
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
  const isHome = pathname === '/' || pathname === '/index.html';

  return (
    <>
      {isHome ? <Home /> : <NotFound pathname={pathname} />}
      <Film />
    </>
  );
}
