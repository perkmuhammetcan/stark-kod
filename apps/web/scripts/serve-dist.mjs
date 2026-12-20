// Build çıktısını vercel.json güvenlik başlıklarıyla yerelde sunar (CSP denemesi). Kullanım: npm run serve:dist
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const dist = fileURLToPath(new URL('dist/web/browser/', root));
const vercelJson = new URL('vercel.json', root);
const cfg = JSON.parse(await readFile(vercelJson, 'utf8'));
const headers = { ...cfg.routes[0].headers };
headers['Content-Security-Policy'] = headers['Content-Security-Policy']
  .replace("connect-src 'self'", "connect-src 'self' http://127.0.0.1:54321")
  .replace('; upgrade-insecure-requests', '');
delete headers['Strict-Transport-Security'];
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
  '.webmanifest': 'application/manifest+json',
  '.ico': 'image/x-icon',
};

const exists = async (p) => (await stat(p).catch(() => null))?.isFile();
createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = join(dist, path);
  if (!(await exists(file))) {
    if (path.startsWith('/panel')) file = join(dist, 'index.csr.html');
    else if (await exists(join(dist, path, 'index.html'))) file = join(dist, path, 'index.html');
    else file = join(dist, '404.html');
  }
  res.writeHead(200, {
    ...headers,
    'Content-Type': types[extname(file)] ?? 'application/octet-stream',
  });
  res.end(await readFile(file));
}).listen(4300, () => console.log('csp-serve http://localhost:4300'));
