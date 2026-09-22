import {readFile,writeFile,mkdir,rm,cp,readdir} from 'node:fs/promises';
import path from 'node:path';
const config=JSON.parse(await readFile('.openai/hosting.json','utf8'));
if(config.project_id!=='appgprj_6aadd37f3b40819181a2ff29091b9673') throw new Error('Unexpected site identity');
const menuText=await readFile('public/menu.js','utf8');
const menu=JSON.parse(menuText.replace(/^const MENU = /,'').trim().replace(/;$/,''));
if(menu.length!==120) throw new Error('Menu must preserve all 120 flavors');
await rm('dist',{recursive:true,force:true});
await mkdir('dist/server',{recursive:true});
await mkdir('dist/.openai',{recursive:true});
await cp('public','dist/client',{recursive:true});
const worker=await readFile('server/worker.mjs','utf8');
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.txt':'text/plain; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg'};
const assets={};
async function collect(directory){
  for(const entry of await readdir(directory,{withFileTypes:true})){
    const file=path.join(directory,entry.name);
    if(entry.isDirectory()){await collect(file);continue;}
    const extension=path.extname(file),binary=!['.html','.css','.js','.svg'].includes(extension);
    const bytes=await readFile(file);assets['/'+path.relative('public',file)]={type:types[extension]||'application/octet-stream',binary,content:bytes.toString(binary?'base64':'utf8')};
  }
}
await collect('public');
await writeFile('dist/server/index.js',`const MENU=${JSON.stringify(menu)};\nconst PUBLIC_ASSETS=${JSON.stringify(assets)};\n${worker}`);
await writeFile('dist/.openai/hosting.json',JSON.stringify(config,null,2)+'\n');
await cp('drizzle','dist/.openai/drizzle',{recursive:true});
console.log('Built menu, order service and kitchen panel. Automatic printing remains disconnected.');
