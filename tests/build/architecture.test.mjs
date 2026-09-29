import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';

test('contrato de arquitetura: Vercel não expõe o protótipo de pedidos', async () => {
  const files = await readdir('vercel-dist');
  assert.deepEqual(files.sort(), ['app.js', 'assets', 'favorites.js', 'index.html','launch.js', 'menu.js', 'motion.js', 'robots.txt', 'styles.css', 'theme.js'].sort());
  const app = await readFile('vercel-dist/app.js', 'utf8');
  const html = await readFile('vercel-dist/index.html', 'utf8');
  assert.doesNotMatch(app, /fetch\s*\(|XMLHttpRequest|\/api\/|\/orders|\/cozinha/i);
  assert.doesNotMatch(html, /<form\b|<script[^>]+src="https?:/i);
  assert.match(html, /Favoritos são salvos neste aparelho para consulta\. Eles não são pedidos\./);
});
