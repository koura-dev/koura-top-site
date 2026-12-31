// Minimal static server for the Playwright suite. The site itself has no build
// step and no server, so this only has to behave like a static host: directory
// paths serve index.html, and the MIME types below are the ones the site uses.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT || 4173);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  if (url.pathname === '/api/health') {
    res.writeHead(200, { 'content-type': TYPES['.json'] });
    res.end(JSON.stringify({ ok: true, dbBound: false, needsSetup: true }));
    return;
  }
  if (url.pathname.startsWith('/api/')) {
    res.writeHead(503, { 'content-type': TYPES['.json'] });
    res.end(JSON.stringify({ error: 'D1 not bound in static test server.' }));
    return;
  }
  let file = path.join(ROOT, decodeURIComponent(url.pathname));
  if (!file.startsWith(ROOT)) {
    res.writeHead(403).end('forbidden');
    return;
  }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) {
    const notFound = path.join(ROOT, '404.html');
    res.writeHead(404, { 'content-type': TYPES['.html'] });
    fs.existsSync(notFound) ? fs.createReadStream(notFound).pipe(res) : res.end('not found');
    return;
  }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, '127.0.0.1', () => {
  console.log(`static server on http://127.0.0.1:${PORT}`);
});
