import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, access } from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { once } from 'node:events';
import { createDemoServer } from '../../scripts/serve-demo.mjs';

const root = path.resolve('vercel-dist');
const read = name => readFile(path.join(root, name), 'utf8');

test('Vercel publica somente o cardápio de consulta com os 120 sabores', async () => {
  const config = JSON.parse(await readFile('vercel.json', 'utf8'));
  assert.equal(config.buildCommand, 'npm run build:vercel');
  assert.equal(config.outputDirectory, 'vercel-dist');
  assert.equal(config.cleanUrls, true);
  assert.equal(await read('menu.js'), await readFile('public/menu.js', 'utf8'));
  const menu = vm.runInNewContext(`${await read('menu.js')}; MENU;`);
  assert.equal(menu.length, 120);
  assert.equal(new Set(menu.map(item => item.id)).size, 120);
  const html = await read('index.html');
  assert.match(html, /<html lang="pt-BR" data-theme="dark">/);
  assert.match(html, /Explore o cardápio/);
  assert.match(html, /Busque por sabor ou ingrediente/);
  assert.doesNotMatch(html, /(?:href|action)="\/?(?:login|cozinha|pedido|mesas|api\/orders)(?:\/|\?|"|#)/i);
  assert.match(await read('robots.txt'), /Disallow: \/\n/);
  for (const file of ['demo.js', 'engine.js', 'orders.js', 'kitchen.js', 'login.html', 'cozinha.html', 'mesas.html', 'avaliacao.html', 'server/index.js', '.env']) {
    await assert.rejects(access(path.join(root, file)), { code: 'ENOENT' });
  }
  assert.deepEqual((await readdir(root)).sort(), ['app.js','assets','favorites.js','index.html','launch.js','menu.js','motion.js','robots.txt','styles.css','theme.js'].sort());
});

test('a página publicada referencia somente assets locais existentes', async () => {
  const html = await read('index.html');
  for (const [, value] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (/^(?:#|https?:|data:|mailto:|tel:)/.test(value)) continue;
    const url = new URL(value, 'https://cardapio.example/');
    await assert.doesNotReject(access(path.join(root, url.pathname.slice(1))), value);
  }
  assert.match(html, /noindex,nofollow/);
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/i, 'A CSP da Vercel não permite scripts inline');
  assert.match(html, /<script src="launch\.js"><\/script>/);
  assert.match(html, /<script src="theme\.js"><\/script>/);
  assert.match(await read('theme.js'), /cara-de-mau-theme/);
  assert.match(await read('launch.js'), /readystatechange/);
  assert.match(await read('app.js'), /data-category/);
  assert.match(html, /Favoritos/);
  assert.match(html, /não são pedidos/);
  assert.match(await read('favorites.js'), /cara-de-mau:catalog-favorites:v1/);
  assert.match(html, /loading="lazy"/);
  assert.match(html, /fetchpriority="high"/);
  assert.match(await read('styles.css'), /prefers-reduced-motion:reduce/);
  assert.match(await read('motion.js'), /prefers-reduced-motion: reduce/);
});

test('servidor local serve cardápio e assets, mas não rotas de pedidos', async t => {
  const server = await createDemoServer(root);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => { server.close(resolve); server.closeAllConnections(); }));
  const base = `http://127.0.0.1:${server.address().port}`;
  const response = await fetch(base + '/');
  assert.equal(response.status, 200);
  const config = JSON.parse(await readFile('vercel.json', 'utf8'));
  for (const { key, value } of config.headers[0].headers) assert.equal(response.headers.get(key), value);
  assert.match(response.headers.get('content-type'), /text\/html/);
  const image = await fetch(base + '/assets/logo.svg');
  assert.equal(image.headers.get('content-type'), 'image/svg+xml');
  assert.deepEqual(Buffer.from(await image.arrayBuffer()), await readFile(path.join(root, 'assets/logo.svg')));
  assert.equal((await fetch(base + '/menu.js', { method: 'HEAD' })).status, 200);
  for (const route of ['/login', '/admin', '/mesas', '/cozinha', '/avaliacao', '/api/orders', '/.env', '/package.json', '/%2e%2e%2fpackage.json']) {
    assert.equal((await fetch(base + route)).status, 404, route);
  }
  assert.equal((await fetch(base + '/', { method: 'POST' })).status, 405);
});
