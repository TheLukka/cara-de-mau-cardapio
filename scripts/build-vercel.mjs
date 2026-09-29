import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const output = path.join(root, 'vercel-dist');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

for (const name of ['index.html', 'styles.css', 'app.js', 'favorites.js', 'motion.js', 'launch.js', 'theme.js']) {
  await cp(path.join(root, 'catalog', name), path.join(output, name));
}
await cp(path.join(root, 'public', 'menu.js'), path.join(output, 'menu.js'));
await cp(path.join(root, 'public', 'assets'), path.join(output, 'assets'), { recursive: true });
await writeFile(path.join(output, 'robots.txt'), 'User-agent: *\nDisallow: /\n');

console.log('Cardápio visual criado em vercel-dist. Consulta apenas; nenhuma rota de pedidos foi publicada.');
