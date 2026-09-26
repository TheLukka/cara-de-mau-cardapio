import { readdir, readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';

if (Number(process.versions.node.split('.')[0]) !== 24) {
  throw new Error('Use Node.js 24, conforme .nvmrc e package.json.');
}

async function collect(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await collect(file));
    else if (entry.isFile() && /\.(?:mjs|js)$/.test(file)) files.push(file);
  }
  return files;
}

const files = (await Promise.all(['catalog', 'public', 'demo', 'server', 'scripts', 'tests'].map(collect))).flat();
for (const file of files) {
  const result = spawnSync(process.execPath, ['--check', file], { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}

const packageJson = JSON.parse(await readFile('package.json', 'utf8'));
const lock = JSON.parse(await readFile('package-lock.json', 'utf8'));
if (JSON.stringify(packageJson.devDependencies) !== JSON.stringify(lock.packages[''].devDependencies)) {
  throw new Error('package-lock.json está desatualizado.');
}
JSON.parse(await readFile('vercel.json', 'utf8'));
console.log(`Sintaxe verificada: ${files.length} arquivos JavaScript. Configurações JSON válidas.`);
