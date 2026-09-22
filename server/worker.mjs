// MENU and PUBLIC_ASSETS are inserted by the build from the public source files.
const COOKIE = '__Host-cdm-table';
const ROLES = ['admin','kitchen','tables'];
const SESSION_HOURS = 12;
const STATUSES = ['received','preparing','ready','delivered','cancelled'];
const NEXT = {received:['preparing','cancelled'],preparing:['ready','cancelled'],ready:['delivered','cancelled'],delivered:[],cancelled:[]};
const flavorById = new Map(MENU.map(item=>[item.id,item]));

class HttpError extends Error { constructor(status,message){super(message);this.status=status;} }
function json(value,status=200,headers={}) {
  return new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',...headers}});
}
function db(env){if(!env.DB)throw new HttpError(503,'Pedidos indisponíveis no momento. Suas escolhas foram mantidas.');return env.DB;}
function mutationGuard(request){
  const url=new URL(request.url);
  if(request.headers.get('origin')!==url.origin || request.headers.get('sec-fetch-site')==='cross-site')throw new HttpError(403,'Origem do pedido não autorizada.');
  if(!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))throw new HttpError(415,'Envie o pedido no formato esperado.');
}
async function body(request){
  if(Number(request.headers.get('content-length'))>32000)throw new HttpError(413,'Pedido muito grande.');
  const text=await request.text();if(text.length>32000)throw new HttpError(413,'Pedido muito grande.');
  try {const data=JSON.parse(text);if(!data || Array.isArray(data) || typeof data!=='object')throw 0;return data;}catch{throw new HttpError(400,'Pedido inválido.');}
}
async function hash(value){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)))].map(x=>x.toString(16).padStart(2,'0')).join('');}
function identity(request){
  // These headers are supplied by the Sites dispatcher after ChatGPT sign-in.
  const id=request.headers.get('oai-authenticated-user-id');
  if(!id)return null;
  return {id,email:(request.headers.get('oai-authenticated-user-email')||'').trim().toLowerCase()};
}
function staffView(row){return {id:row.id,name:row.name,email:row.email,role:row.role,active:!!row.active,version:row.version,owner:row.id==='owner',connected:!!row.user_id};}
async function membership(request,env){
  const user=identity(request);if(!user)return null;
  let member=await db(env).prepare('SELECT * FROM staff_members WHERE user_id = ?').bind(user.id).first();
  if(member)return member.active?member:null;
  // Only the preconfigured, verified owner may claim the initial administrator.
  // The account is then pinned to its stable per-site ID, not repeatedly to email.
  const ownerEmail=(env.CDM_OWNER_EMAIL||'').trim().toLowerCase();
  if(ownerEmail&&user.email===ownerEmail){
    const now=new Date().toISOString();
    await db(env).prepare('INSERT INTO staff_members (id,user_id,email,name,role,active,version,created_at,updated_at,updated_by) VALUES (?,?,?,?,?,1,1,?,?,?) ON CONFLICT DO NOTHING').bind('owner',user.id,user.email,'Administrador principal','admin',now,now,user.id).run();
    member=await db(env).prepare('SELECT * FROM staff_members WHERE user_id = ?').bind(user.id).first();
    if(member)return member.active?member:null;
  }
  if(!user.email)return null;
  // Admins preauthorize the verified account email; first use pins it to the ID.
  await db(env).prepare('UPDATE staff_members SET user_id = ? WHERE email = ? AND user_id IS NULL AND active = 1').bind(user.id,user.email).run();
  member=await db(env).prepare('SELECT * FROM staff_members WHERE user_id = ? AND active = 1').bind(user.id).first();
  return member||null;
}
async function requireStaff(request,env,roles){
  if(!identity(request))throw new HttpError(401,'Entre pelo LOGIN da equipe para continuar.');
  const member=await membership(request,env);
  if(!member||!roles.includes(member.role))throw new HttpError(403,'Sua conta não tem permissão para esta área. Peça a liberação ao administrador.');
  return member;
}
function validStaff(input){
  const name=typeof input.name==='string'?input.name.trim():'';
  const email=typeof input.email==='string'?input.email.trim().toLowerCase():'';
  if(name.length<2||name.length>80)throw new HttpError(400,'Informe um nome com 2 a 80 caracteres.');
  if(email.length>254||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new HttpError(400,'Informe o e-mail usado na conta ChatGPT dessa pessoa.');
  if(!ROLES.includes(input.role))throw new HttpError(400,'Escolha um perfil válido.');
  return {name,email,role:input.role};
}
async function session(request,env){
  const cookie=(request.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='));
  if(!cookie)return null;
  const token=cookie.slice(COOKIE.length+1);if(!/^[a-f0-9-]{36}$/.test(token))return null;
  const since=new Date(Date.now()-SESSION_HOURS*60*60*1000).toISOString();
  return db(env).prepare('SELECT id, owner_id, table_number, created_at FROM table_sessions WHERE token_hash = ? AND active = 1 AND created_at > ?').bind(await hash(token),since).first();
}
function view(row){return {id:row.id,number:String(row.id).padStart(4,'0'),table:row.table_number,sessionId:row.session_id,requestId:row.request_id,items:JSON.parse(row.items_json),note:row.note,totalSlices:row.total_slices,status:row.status,createdAt:row.created_at,updatedAt:row.updated_at,mode:'test',automaticPrinting:false};}
function validateItems(input){
  if(!Array.isArray(input)||input.length<1||input.length>120)throw new HttpError(400,'Escolha pelo menos um sabor.');
  const seen=new Set();let total=0;
  const items=input.map(item=>{
    if(!item || !Number.isInteger(item.id) || !flavorById.has(item.id) || seen.has(item.id))throw new HttpError(400,'Há um sabor inválido no pedido.');
    if(!Number.isInteger(item.quantity)||item.quantity<1||item.quantity>99)throw new HttpError(400,'Confira a quantidade de fatias de cada sabor.');
    seen.add(item.id);total+=item.quantity;const p=flavorById.get(item.id);
    return {id:p.id,name:p.name,flavor:p.translation,quantity:item.quantity};
  }).sort((a,b)=>a.id-b.id);
  if(total>999)throw new HttpError(400,'A quantidade informada é muito grande. Confira o pedido.');
  return {items,total};
}
async function api(request,env){
  const url=new URL(request.url);const path=url.pathname;
  if(!['GET','HEAD'].includes(request.method))mutationGuard(request);
  if(path==='/api/auth/me'&&request.method==='GET'){
    const user=identity(request);const member=await membership(request,env);
    return json({signedIn:!!user,email:user?.email||null,staff:member?staffView(member):null});
  }
  if(path==='/api/staff'&&request.method==='GET'){
    await requireStaff(request,env,['admin']);
    const result=await db(env).prepare('SELECT * FROM staff_members ORDER BY active DESC, name COLLATE NOCASE').all();
    return json({members:result.results.map(staffView)});
  }
  if(path==='/api/staff'&&request.method==='POST'){
    const admin=await requireStaff(request,env,['admin']);const input=validStaff(await body(request));
    const previous=await db(env).prepare('SELECT id FROM staff_members WHERE email = ?').bind(input.email).first();
    if(previous)throw new HttpError(409,'Este e-mail já está cadastrado. Altere ou reative o acesso na lista.');
    const id=crypto.randomUUID(),now=new Date().toISOString();
    const result=await db(env).prepare('INSERT INTO staff_members (id,email,name,role,active,version,created_at,updated_at,updated_by) VALUES (?,?,?,?,1,1,?,?,?) ON CONFLICT(email) DO NOTHING').bind(id,input.email,input.name,input.role,now,now,admin.user_id).run();
    if(!result.meta.changes)throw new HttpError(409,'Este e-mail acaba de ser cadastrado. Atualize a lista.');
    return json({member:staffView(await db(env).prepare('SELECT * FROM staff_members WHERE id = ?').bind(id).first())},201);
  }
  const staffChange=path.match(/^\/api\/staff\/([a-f0-9-]{36}|owner)$/);
  if(staffChange&&request.method==='PATCH'){
    const admin=await requireStaff(request,env,['admin']);const input=await body(request);
    const row=await db(env).prepare('SELECT * FROM staff_members WHERE id = ?').bind(staffChange[1]).first();
    if(!row)throw new HttpError(404,'Pessoa não encontrada.');
    if(row.id==='owner'||row.id===admin.id)throw new HttpError(403,'O acesso do administrador principal e o seu próprio acesso ficam protegidos.');
    if(!ROLES.includes(input.role)||typeof input.active!=='boolean'||!Number.isInteger(input.version))throw new HttpError(400,'Confira o perfil e a situação do acesso.');
    const result=await db(env).prepare('UPDATE staff_members SET role = ?, active = ?, version = version + 1, updated_at = ?, updated_by = ? WHERE id = ? AND version = ?').bind(input.role,input.active?1:0,new Date().toISOString(),admin.user_id,row.id,input.version).run();
    if(!result.meta.changes)throw new HttpError(409,'O acesso mudou em outra tela. Atualize a lista antes de salvar.');
    return json({member:staffView(await db(env).prepare('SELECT * FROM staff_members WHERE id = ?').bind(row.id).first())});
  }
  if(path==='/api/bootstrap'&&request.method==='GET'){
    const current=await session(request,env);
    return json({mode:'test',automaticPrinting:false,session:current?{id:current.id,table:current.table_number,createdAt:current.created_at}:null});
  }
  if(path==='/api/session'&&request.method==='POST'){
    const member=await requireStaff(request,env,['admin','tables']);const user=member.user_id;
    const input=await body(request);const table=String(input.table??'').trim();
    if(!/^\d{1,4}$/.test(table)||Number(table)<1)throw new HttpError(400,'Informe uma mesa de 1 a 9999.');
    const current=await session(request,env);const id=crypto.randomUUID();const token=crypto.randomUUID();const now=new Date().toISOString();
    const statements=[];
    if(current)statements.push(db(env).prepare('UPDATE table_sessions SET active = 0 WHERE id = ?').bind(current.id));
    statements.push(db(env).prepare('INSERT INTO table_sessions (id, token_hash, owner_id, table_number, active, created_at) VALUES (?, ?, ?, ?, 1, ?)').bind(id,await hash(token),user,String(Number(table)),now));
    await db(env).batch(statements);
    return json({session:{id,table:String(Number(table)),createdAt:now}},201,{'Set-Cookie':`${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=43200`});
  }
  if(path==='/api/orders'&&request.method==='POST'){
    const current=await session(request,env);if(!current)throw new HttpError(409,'Peça à equipe para configurar a mesa ou iniciar um novo atendimento.');
    const user=current.owner_id;
    const input=await body(request);
    if(input.sessionId!==current.id)throw new HttpError(409,'O atendimento mudou. Recarregue a página antes de confirmar.');
    if(typeof input.requestId!=='string'||! /^[a-f0-9-]{36}$/.test(input.requestId))throw new HttpError(400,'Identificador de pedido inválido.');
    if(typeof input.note!=='string'||input.note.length>200)throw new HttpError(400,'A observação deve ter até 200 caracteres.');
    const {items,total}=validateItems(input.items);const note=input.note.trim();const itemsJson=JSON.stringify(items);
    const previous=await db(env).prepare('SELECT * FROM orders WHERE session_id = ? AND request_id = ? AND owner_id = ?').bind(current.id,input.requestId,user).first();
    if(previous){if(previous.items_json!==itemsJson||previous.note!==note)throw new HttpError(409,'Essa confirmação já foi usada em outro pedido. Confira Meus pedidos.');return json({order:view(previous),replayed:true});}
    const now=new Date().toISOString();
    // The unique session/request index also protects simultaneous submissions.
    await db(env).prepare('INSERT INTO orders (request_id, owner_id, session_id, table_number, items_json, note, total_slices, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(session_id, request_id) DO NOTHING').bind(input.requestId,user,current.id,current.table_number,itemsJson,note,total,'received',now,now).run();
    const created=await db(env).prepare('SELECT * FROM orders WHERE session_id = ? AND request_id = ? AND owner_id = ?').bind(current.id,input.requestId,user).first();
    if(!created)throw new HttpError(503,'Não foi possível confirmar o pedido. Tente novamente.');
    if(created.items_json!==itemsJson||created.note!==note)throw new HttpError(409,'Essa confirmação já pertence a outro pedido.');
    return json({order:view(created)},201);
  }
  if(path==='/api/orders'&&request.method==='GET'){
    if(url.searchParams.get('scope')==='kitchen'){
      await requireStaff(request,env,['admin','kitchen']);
      const since=new Date(Date.now()-72*60*60*1000).toISOString();
      const result=await db(env).prepare('SELECT * FROM orders WHERE created_at >= ? OR status IN (?, ?, ?) ORDER BY id DESC LIMIT 200').bind(since,'received','preparing','ready').all();
      return json({orders:result.results.map(view),mode:'test',automaticPrinting:false});
    }
    const current=await session(request,env);if(!current)return json({orders:[]});
    const result=await db(env).prepare('SELECT * FROM orders WHERE session_id = ? ORDER BY id DESC LIMIT 100').bind(current.id).all();
    return json({orders:result.results.map(view)});
  }
  const change=path.match(/^\/api\/orders\/(\d+)\/status$/);
  if(change&&request.method==='PATCH'){
    await requireStaff(request,env,['admin','kitchen']);
    const input=await body(request);
    if(!STATUSES.includes(input.status)||!STATUSES.includes(input.expectedStatus))throw new HttpError(400,'Situação de pedido inválida.');
    const row=await db(env).prepare('SELECT * FROM orders WHERE id = ?').bind(Number(change[1])).first();
    if(!row)throw new HttpError(404,'Pedido não encontrado.');
    if(row.status!==input.expectedStatus)throw new HttpError(409,'Esse pedido já foi atualizado. A fila será recarregada.');
    if(!NEXT[row.status].includes(input.status))throw new HttpError(409,'Essa mudança não está disponível para o pedido.');
    const result=await db(env).prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ? AND status = ?').bind(input.status,new Date().toISOString(),row.id,row.status).run();
    if(!result.meta.changes)throw new HttpError(409,'Esse pedido mudou em outra tela. Atualize a fila.');
    return json({order:view(await db(env).prepare('SELECT * FROM orders WHERE id = ?').bind(row.id).first())});
  }
  throw new HttpError(404,'Recurso não encontrado.');
}
export default {
  async fetch(request,env){
    const url=new URL(request.url);
    try {
      if(url.pathname.startsWith('/api/'))return await api(request,env);
      if(!['GET','HEAD'].includes(request.method))return new Response('Método não permitido',{status:405});
      let pathname=url.pathname.replace(/\/$/,'')||'/';
      const protectedPages={ '/admin':['admin'], '/admin.html':['admin'], '/cozinha':['admin','kitchen'], '/cozinha.html':['admin','kitchen'], '/mesas':['admin','tables'], '/mesas.html':['admin','tables'] };
      if(protectedPages[pathname]){
        try{await requireStaff(request,env,protectedPages[pathname]);}
        catch(error){if(error.status===401||error.status===403){const area=pathname.startsWith('/admin')?'admin':pathname.startsWith('/cozinha')?'cozinha':'mesas';return new Response(null,{status:303,headers:{Location:'/login?area='+area,'Cache-Control':'private, no-store'}});}throw error;}
      }
      pathname=({'/':'/index.html','/login':'/login.html','/admin':'/admin.html','/mesas':'/mesas.html','/cozinha':'/cozinha.html'})[pathname]||pathname;
      const asset=PUBLIC_ASSETS[pathname];if(!asset)return new Response('Página não encontrada',{status:404});
      const content=asset.binary?Uint8Array.from(atob(asset.content),c=>c.charCodeAt(0)):asset.content;
      return new Response(request.method==='HEAD'?null:content,{headers:{'Content-Type':asset.type,'Cache-Control':pathname.endsWith('.html')?'private, no-store':'public, max-age=300','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; base-uri 'self'; form-action 'self'; object-src 'none'"}});
    }catch(error){
      if(error instanceof HttpError)return json({error:error.message},error.status);
      console.error('order-service',error?.message||'unknown failure');
      return json({error:'O serviço está indisponível. Suas escolhas foram mantidas; tente novamente.'},503);
    }
  }
};
