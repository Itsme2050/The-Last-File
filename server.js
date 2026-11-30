/**
 * THE LAST FILE — local server.
 *
 * The 404 experience must be a real HTTP 404. Vite's default SPA fallback returns
 * index.html with status 200, so this server owns the routing:
 *
 *   /                      -> 200 index.html
 *   /index.html            -> 200 index.html
 *   /assets/*, /favicon.*  -> 200 static (404 when genuinely missing)
 *   anything else          -> 404 + the rendered experience
 *
 * `npm run dev`        -> Vite in middleware mode (HMR, real 404 statuses)
 * `npm run preview`    -> serves the built `dist/` folder
 */
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PROD = process.argv.includes('--production') || process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT || (PROD ? 4173 : 5173));
const HOST = process.env.HOST || '127.0.0.1';
const DIST = path.join(ROOT, 'dist');

const HOME_PATHS = new Set(['/', '/index.html']);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
  '.map': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

const server = http.createServer();
let vite = null;

async function sendHtml(res, req, status, url) {
  let html;
  if (vite) {
    html = await readFile(path.join(ROOT, 'index.html'), 'utf8');
    html = await vite.transformIndexHtml(url, html);
  } else {
    html = await readFile(path.join(DIST, 'index.html'), 'utf8');
  }
  res.writeHead(status, {
    'content-type': MIME['.html'],
    'cache-control': 'no-store',
    'x-robots-tag': 'noindex',
    'x-powered-by': 'the-last-file',
  });
  res.end(req.method === 'HEAD' ? undefined : html);
}

async function serveStatic(req, res, pathname) {
  const rel = pathname.replace(/^\/+/, '');
  const file = path.join(DIST, rel);
  if (!file.startsWith(DIST)) return false;
  try {
    const info = await stat(file);
    if (!info.isFile()) return false;
    res.writeHead(200, {
      'content-type': MIME[path.extname(file)] || 'application/octet-stream',
      'content-length': info.size,
      'cache-control': rel.startsWith('assets/') ? 'public, max-age=31536000, immutable' : 'public, max-age=3600',
    });
    if (req.method === 'HEAD') return res.end();
    createReadStream(file).pipe(res);
    return true;
  } catch {
    return false;
  }
}

async function handleNode(req, res) {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  let pathname = url.pathname;
  try {
    pathname = decodeURIComponent(pathname);
  } catch {
    /* keep raw pathname */
  }

  // 1. dev: let Vite handle modules, HMR and public files
  if (vite) {
    await new Promise((resolve) => {
      vite.middlewares(req, res, () => resolve());
    });
    if (res.writableEnded) return;
  }

  // 2. a request for a file that does not exist: a plain, honest 404
  const looksLikeFile = path.extname(pathname) !== '' && !HOME_PATHS.has(pathname);
  if (looksLikeFile) {
    if (!vite && (await serveStatic(req, res, pathname))) return;
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    return res.end('Not found');
  }

  // 3. an app route: the homepage is a 200, every other path is a genuine 404
  if (HOME_PATHS.has(pathname)) return sendHtml(res, req, 200, pathname);
  return sendHtml(res, req, 404, pathname);
}

server.on('request', (req, res) => {
  handleNode(req, res).catch((err) => {
    console.error('[server]', err);
    if (!res.headersSent) res.writeHead(500, { 'content-type': 'text/plain' });
    res.end('Internal server error');
  });
});

if (vite === null && !PROD) {
  const { createServer } = await import('vite');
  vite = await createServer({
    server: { middlewareMode: true, hmr: { server }, host: HOST },
    appType: 'custom',
  });
}

server.listen(PORT, HOST, () => {
  const mode = PROD ? 'production build' : 'dev (vite middleware)';
  console.log(`THE LAST FILE — ${mode} — http://${HOST}:${PORT}`);
  console.log('missing routes answer with a real HTTP 404');
});
