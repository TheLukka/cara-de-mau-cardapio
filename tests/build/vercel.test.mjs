import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, access } from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { once } from 'node:events';
import { createDemoServer } from '../../scripts/serve-demo.mjs';

const root = path.resolve('vercel-dist');
const read = name => readFile(path.join(root, name), 'utf8');

test('Vercel preserva cardápio e publica somente a demonstração', async () => {
  const config = JSON.parse(await readFile('vercel.json', 'utf8'));
  assert.equal(config.buildCommand, 'npm run build:vercel');
  assert.equal(config.outputDirectory, 'vercel-dist');
  assert.equal(config.cleanUrls, true);
  assert.equal(await read('menu.js'), await readFile('public/menu.js', 'utf8'));
  const menu = vm.runInNewContext(`${await read('menu.js')}; MENU;`);
  assert.equal(menu.length, 120);
  assert.equal(new Set(menu.map(item => item.id)).size, 120);
  for (const file of ['server/index.js', '.env', '.openai/hosting.json', 'login.js']) {
    await assert.rejects(access(path.join(root, file)), { code: 'ENOENT' });
  }
  assert.match(await read('demo.js'), /DEMONSTRAÇÃO PARA O TI/);
  assert.match(await read('login.html'), /Não há login real/);
  assert.match(await read('robots.txt'), /Disallow: \//);
});

test('todas as páginas carregam a simulação antes dos scripts da interface e têm links locais válidos', async () => {
  const pages = (await readdir(root)).filter(name => name.endsWith('.html'));
  for (const name of pages) {
    const html = await read(name);
    const scripts = [...html.matchAll(/<script\b[^>]*src="([^"]+)"/g)].map(match => match[1]);
    assert.deepEqual(scripts.slice(0, 2), ['/engine.js', '/demo.js'], name);
    assert.match(html, /noindex,nofollow/, name);
    assert.doesNotMatch(html, /href="\/(?:signin|signout)-with-chatgpt/, name);
    for (const [, value] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if (/^(?:#|https?:|data:|mailto:|tel:)/.test(value)) continue;
      const url = new URL(value, `https://demo.example/${name}`);
      let file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
      if (!path.extname(file)) file += '.html';
      await assert.doesNotReject(access(path.join(root, file)), `${name}: ${value}`);
    }
  }
});

test('servidor local abre as rotas sem extensão, mantém binários e não simula uma API real', async t => {
  const server = await createDemoServer(root);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => { server.close(resolve); server.closeAllConnections(); }));
  const base = `http://127.0.0.1:${server.address().port}`;
  for (const route of ['/', '/login', '/admin?perfil=admin', '/mesas', '/cozinha', '/avaliacao']) {
    const response = await fetch(base + route);
    assert.equal(response.status, 200, route);
    assert.match(response.headers.get('content-type'), /text\/html/);
  }
  const image = await fetch(base + '/assets/hero.webp');
  assert.equal(image.headers.get('content-type'), 'image/webp');
  assert.deepEqual(Buffer.from(await image.arrayBuffer()), await readFile(path.join(root, 'assets/hero.webp')));
  assert.equal((await fetch(base + '/menu.js', { method: 'HEAD' })).status, 200);
  for (const route of ['/api/orders', '/.env', '/package.json', '/%2e%2e%2fpackage.json']) {
    assert.equal((await fetch(base + route)).status, 404, route);
  }
  assert.equal((await fetch(base + '/', { method: 'POST' })).status, 405);
});
