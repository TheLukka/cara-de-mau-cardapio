import test from 'node:test';
import assert from 'node:assert/strict';
import { cp, lstat, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { createDemoServer } from '../../scripts/serve-demo.mjs';

const expectedAssets = [
  'logo.svg', 'hero.webp', 'fonts.css',
  'font-0.ttf', 'font-1.ttf', 'font-2.ttf', 'font-3.ttf',
  'font-4.ttf', 'font-5.ttf', 'font-6.ttf',
  'LICENSE-cinzel.txt', 'LICENSE-dmsans.txt'
].sort();

test('política de segurança do cardápio não permite conexões, formulários ou scripts externos', async () => {
  const config = JSON.parse(await readFile('vercel.json', 'utf8'));
  const headers = new Map(config.headers.find(rule => rule.source === '/(.*)').headers.map(({ key, value }) => [key.toLowerCase(), value]));
  const directives = new Map(headers.get('content-security-policy').split(';').map(part => {
    const [name, ...values] = part.trim().split(/\s+/);
    return [name, values.join(' ')];
  }));
  for (const directive of ['connect-src', 'base-uri', 'form-action', 'object-src', 'frame-src', 'worker-src']) {
    assert.equal(directives.get(directive), "'none'", directive);
  }
  assert.equal(directives.get('script-src'), "'self'");
  assert.equal(directives.get('frame-ancestors'), "'self'");
  assert.equal(headers.get('x-frame-options'), 'SAMEORIGIN');
  assert.equal(headers.get('x-content-type-options'), 'nosniff');
  assert.equal(headers.get('referrer-policy'), 'same-origin');
  for (const feature of ['camera', 'microphone', 'geolocation', 'payment', 'usb', 'accelerometer', 'gyroscope', 'magnetometer']) {
    assert.ok(headers.get('permissions-policy').split(', ').includes(`${feature}=()`), feature);
  }
  assert.equal(config.rewrites, undefined, 'Não criar fallback que exponha as antigas rotas');
});

test('somente os assets públicos aprovados entram no artefato e as fontes CSS existem', async () => {
  assert.deepEqual((await readdir('vercel-dist/assets')).sort(), expectedAssets);
  for (const name of expectedAssets) assert.equal((await lstat(path.join('vercel-dist/assets', name))).isFile(), true, name);
  const css = await readFile('vercel-dist/assets/fonts.css', 'utf8');
  for (const [, name] of css.matchAll(/url\(['"]?([^'"\)]+)['"]?\)/g)) {
    assert.ok(expectedAssets.includes(name), name);
  }
});

test('build ignora arquivos extras e rejeita um asset autorizado que vire link simbólico', async t => {
  const fixture = await mkdtemp(path.join(tmpdir(), 'cara-de-mau-security-'));
  t.after(() => rm(fixture, { recursive: true, force: true }));
  await cp('catalog', path.join(fixture, 'catalog'), { recursive: true });
  await mkdir(path.join(fixture, 'public', 'assets'), { recursive: true });
  await cp('public/menu.js', path.join(fixture, 'public', 'menu.js'));
  for (const name of expectedAssets) await cp(path.join('public/assets', name), path.join(fixture, 'public', 'assets', name));
  await writeFile(path.join(fixture, 'public', 'assets', 'private-notes.txt'), 'FICTÍCIO: não publicar');
  await writeFile(path.join(fixture, 'public', 'assets', '.env'), 'FICTÍCIO: não publicar');
  const build = () => spawnSync(process.execPath, [path.resolve('scripts/build-vercel.mjs')], { cwd: fixture, encoding: 'utf8', timeout: 15_000 });
  const first = build();
  assert.equal(first.status, 0, first.stderr);
  assert.deepEqual((await readdir(path.join(fixture, 'vercel-dist', 'assets'))).sort(), expectedAssets);
  const logo = path.join(fixture, 'public', 'assets', 'logo.svg');
  await rm(logo);
  await symlink('private-notes.txt', logo);
  const second = build();
  assert.notEqual(second.status, 0);
  assert.match(second.stderr, /Asset público deve ser arquivo regular: logo\.svg/);
});

test('headers de segurança também acompanham scripts, imagens e respostas inexistentes no servidor de teste', async t => {
  const server = await createDemoServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => { server.close(resolve); server.closeAllConnections(); }));
  const base = `http://127.0.0.1:${server.address().port}`;
  for (const [route, status] of [['/app.js', 200], ['/assets/logo.svg', 200], ['/.git/config', 404], ['/server/worker.mjs', 404], ['/api/orders', 404]]) {
    const response = await fetch(base + route);
    assert.equal(response.status, status, route);
    assert.match(response.headers.get('content-security-policy'), /connect-src 'none'/);
    assert.equal(response.headers.get('x-frame-options'), 'SAMEORIGIN');
    await response.arrayBuffer();
  }
});
