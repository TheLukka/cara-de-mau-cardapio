import { cp, lstat, mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const output = path.join(root, 'vercel-dist');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

for (const name of ['index.html', 'styles.css', 'app.js', 'favorites.js', 'motion.js', 'launch.js', 'theme.js']) {
  await cp(path.join(root, 'catalog', name), path.join(output, name));
}
await cp(path.join(root, 'public', 'menu.js'), path.join(output, 'menu.js'));
// This is a public artifact: never copy an entire source directory. New assets
// must be explicitly reviewed here and in the publication contract tests.
const publicAssets = [
  'logo.svg', 'hero.webp', 'fonts.css',
  'font-0.ttf', 'font-1.ttf', 'font-2.ttf', 'font-3.ttf',
  'font-4.ttf', 'font-5.ttf', 'font-6.ttf',
  'LICENSE-cinzel.txt', 'LICENSE-dmsans.txt'
];
await mkdir(path.join(output, 'assets'));
for (const name of publicAssets) {
  const source = path.join(root, 'public', 'assets', name);
  if (!(await lstat(source)).isFile()) throw new Error(`Asset público deve ser arquivo regular: ${name}`);
  await cp(source, path.join(output, 'assets', name));
}
await writeFile(path.join(output, 'robots.txt'), 'User-agent: *\nDisallow: /\n');

console.log('Cardápio visual criado em vercel-dist. Consulta apenas; nenhuma rota de pedidos foi publicada.');
