import http from 'node:http';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.ttf': 'font/ttf',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.ico': 'image/x-icon'
};

export async function createDemoServer(root = path.resolve('vercel-dist')) {
  // Exercise the same security policy locally and in E2E as on Vercel.
  const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
  const headers = config.headers.find(rule => rule.source === '/(.*)').headers;
  const assets = new Map();
  async function collect(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      if (entry.name.startsWith('.')) continue;
      const file = path.join(directory, entry.name);
      if (entry.isDirectory()) { await collect(file); continue; }
      if (!entry.isFile() || !types[path.extname(file)]) continue;
      const url = '/' + path.relative(root, file).split(path.sep).join('/');
      const asset = { bytes: await readFile(file), type: types[path.extname(file)] };
      assets.set(url, asset);
      if (url.endsWith('.html')) assets.set(url.slice(0, -5), asset);
      if (url === '/index.html') assets.set('/', asset);
    }
  }
  await collect(root);
  return http.createServer((request, response) => {
    for (const { key, value } of headers) response.setHeader(key, value);
    response.setHeader('Cache-Control', 'no-store');
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(405, { Allow: 'GET, HEAD' }); response.end(); return;
    }
    let pathname;
    try { pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname); }
    catch { response.writeHead(400); response.end(); return; }
    const asset = assets.get(pathname);
    if (!asset) { response.writeHead(404); response.end(); return; }
    response.writeHead(200, { 'Content-Type': asset.type, 'Content-Length': asset.bytes.length });
    response.end(request.method === 'HEAD' ? undefined : asset.bytes);
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 4173);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT inválida.');
  const server = await createDemoServer();
  server.listen(port, '127.0.0.1', () => console.log(`Cardápio visual local: http://127.0.0.1:${port}. Consulta apenas.`));
}
