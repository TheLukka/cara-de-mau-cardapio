import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../dist/server/index.js';
import {database} from './d1.mjs';
const origin='https://cardapio.example';
function environment(){return {DB:database(),CDM_OWNER_EMAIL:'owner@example.com'};}
function client(env,user='staff-alice'){
  let cookie='';return {get cookie(){return cookie;},set cookie(value){cookie=value;},async call(path,method='GET',value,overrides={}){
    const headers={'oai-authenticated-user-id':user,'oai-authenticated-user-email':user==='staff-alice'?'owner@example.com':user+'@example.com',cookie,...(value?{'content-type':'application/json',origin}:{}),...overrides};
    if(!user){delete headers['oai-authenticated-user-id'];delete headers['oai-authenticated-user-email'];}
    const response=await worker.fetch(new Request(origin+path,{method,headers,...(value?{body:JSON.stringify(value)}:{})}),env);
    if(response.headers.has('set-cookie'))cookie=response.headers.get('set-cookie').split(';')[0];
    return {status:response.status,body:await response.json()};
  }};
}
async function readyClient(env){const c=client(env);const result=await c.call('/api/session','POST',{table:'0082'});assert.equal(result.status,201);return {c,session:result.body.session};}
function payload(session,overrides={}){return {requestId:crypto.randomUUID(),sessionId:session.id,items:[{id:1,quantity:2},{id:3,quantity:3}],note:'Bem quentinha',...overrides};}

test('quantities and table are validated server-side; duplicate submission is one order',async()=>{
  const env=environment();const {c,session}=await readyClient(env);assert.equal(session.table,'82');
  const input=payload(session,{table:'9999'});
  const results=await Promise.all([c.call('/api/orders','POST',input),c.call('/api/orders','POST',input)]);
  assert.ok(results.every(r=>[200,201].includes(r.status)));
  assert.equal(results[0].body.order.id,results[1].body.order.id);
  assert.equal(results[0].body.order.table,'82');assert.equal(results[0].body.order.totalSlices,5);
  assert.equal(results[0].body.order.items[0].name,'Ancorada');assert.equal(results[0].body.order.mode,'test');
  assert.equal(results[0].body.order.automaticPrinting,false);
  assert.equal((await c.call('/api/orders')).body.orders.length,1);
  assert.equal((await c.call('/api/orders','POST',{...input,items:[{id:1,quantity:5}]})).status,409);
});
test('invalid quantities and flavors do not create orders',async()=>{
  const env=environment();const {c,session}=await readyClient(env);
  for(const items of [[],[{id:999,quantity:1}],[{id:1,quantity:0}],[{id:1,quantity:-1}],[{id:1,quantity:1.5}],[{id:1,quantity:100}],[{id:1,quantity:1},{id:1,quantity:1}]]){
    assert.equal((await c.call('/api/orders','POST',payload(session,{items}))).status,400);
  }
  assert.equal((await c.call('/api/orders')).body.orders.length,0);
});
test('new attendance isolates history and leaves previous orders in the kitchen',async()=>{
  const env=environment();const {c,session}=await readyClient(env);
  await c.call('/api/orders','POST',payload(session));const oldCookie=c.cookie;
  const next=await c.call('/api/session','POST',{table:'7'});assert.equal(next.status,201);
  assert.equal((await c.call('/api/orders')).body.orders.length,0);
  assert.equal((await c.call('/api/orders?scope=kitchen')).body.orders.length,1);
  assert.equal((await c.call('/api/orders','POST',payload(session))).status,409);
  const stale=client(env);stale.cookie=oldCookie;assert.equal((await stale.call('/api/orders','POST',payload(session))).status,409);
});
test('the tablet can order without staff sign-in but cannot configure or access the kitchen',async()=>{
  const env=environment();const guest=client(env,'');
  assert.equal((await guest.call('/api/bootstrap')).status,200);
  assert.equal((await guest.call('/api/session','POST',{table:82})).status,401);
  assert.equal((await guest.call('/api/orders?scope=kitchen')).status,401);
  const {c,session}=await readyClient(env);guest.cookie=c.cookie;
  assert.equal((await guest.call('/api/bootstrap')).body.session.table,'82');
  assert.equal((await guest.call('/api/orders','POST',payload(session))).status,201);
  assert.equal((await guest.call('/api/orders')).body.orders.length,1);
  assert.equal((await client(env,'').call('/api/orders')).body.orders.length,0);
  assert.equal((await guest.call('/api/orders','POST',payload(session),{origin:'https://foreign.example'})).status,403);
  const unknown=client(env,'unknown');
  assert.equal((await unknown.call('/api/auth/me')).body.staff,null);
  assert.equal((await unknown.call('/api/orders?scope=kitchen')).status,403);
  assert.equal((await unknown.call('/api/session','POST',{table:82,role:'admin'})).status,403);
  assert.equal((await unknown.call('/api/staff','POST',{name:'Intruder',email:'unknown@example.com',role:'admin'})).status,403);
});
test('kitchen transitions persist, stale writes conflict and completed orders cannot reopen',async()=>{
  const env=environment();const {c,session}=await readyClient(env);
  const order=(await c.call('/api/orders','POST',payload(session))).body.order;
  const route=`/api/orders/${order.id}/status`;
  assert.equal((await c.call(route,'PATCH',{status:'delivered',expectedStatus:'received'})).status,409);
  for(const [from,to] of [['received','preparing'],['preparing','ready'],['ready','delivered']]){
    const change=await c.call(route,'PATCH',{status:to,expectedStatus:from});assert.equal(change.status,200);assert.equal(change.body.order.status,to);
    assert.equal((await c.call(route,'PATCH',{status:to,expectedStatus:from})).status,409);
  }
  assert.equal((await c.call(route,'PATCH',{status:'received',expectedStatus:'delivered'})).status,409);
  assert.equal((await c.call('/api/orders')).body.orders[0].status,'delivered');
});
test('public surfaces load; private surfaces redirect to login including HTML aliases',async()=>{
  for(const path of ['/','/login','/orders.js','/kitchen.css','/assets/logo.svg']){
    const response=await worker.fetch(new Request(origin+path),{});assert.equal(response.status,200,path);assert.ok((await response.arrayBuffer()).byteLength>0);
  }
  for(const path of ['/admin','/admin.html','/cozinha','/cozinha.html','/mesas','/mesas.html']){
    const response=await worker.fetch(new Request(origin+path),{});assert.equal(response.status,303,path);assert.match(response.headers.get('location'),/^\/login\?area=/);
  }
  const env=environment();
  const headers={'oai-authenticated-user-id':'staff-alice','oai-authenticated-user-email':'owner@example.com'};
  for(const path of ['/admin','/mesas','/cozinha'])assert.equal((await worker.fetch(new Request(origin+path,{headers}),env)).status,200);
  assert.equal((await worker.fetch(new Request(origin+'/missing'),{})).status,404);
});

test('admin preauthorizes roles; kitchen shares all tables and table staff cannot see the queue',async()=>{
  const env=environment();const admin=client(env),chef=client(env,'chef'),tables=client(env,'tables');
  for(const [name,role] of [['chef','kitchen'],['tables','tables']])assert.equal((await admin.call('/api/staff','POST',{name,email:name+'@example.com',role})).status,201);
  assert.equal((await chef.call('/api/auth/me')).body.staff.role,'kitchen');
  assert.equal((await tables.call('/api/auth/me')).body.staff.role,'tables');
  assert.equal((await tables.call('/api/staff')).status,403);
  assert.equal((await tables.call('/api/orders?scope=kitchen')).status,403);
  assert.equal((await chef.call('/api/session','POST',{table:82})).status,403);
  assert.equal((await chef.call('/api/staff')).status,403);
  const sessions=[];
  for(const [c,table] of [[admin,1],[tables,82]]){
    const session=(await c.call('/api/session','POST',{table})).body.session;sessions.push(session);
    const guest=client(env,'');guest.cookie=c.cookie;assert.equal((await guest.call('/api/orders','POST',payload(session))).status,201);
  }
  const queue=await chef.call('/api/orders?scope=kitchen');assert.equal(queue.body.orders.length,2);assert.deepEqual(queue.body.orders.map(x=>x.table),['82','1']);
  assert.equal((await tables.call('/api/orders/1/status','PATCH',{status:'preparing',expectedStatus:'received'})).status,403);
  assert.equal((await chef.call('/api/orders/1/status','PATCH',{status:'preparing',expectedStatus:'received'})).status,200);
  // A staff account with a different verified email cannot reclaim a pinned identity.
  const claimant=client(env,'fake-owner');
  assert.equal((await claimant.call('/api/auth/me','GET',undefined,{'oai-authenticated-user-email':'owner@example.com'})).body.staff,null);
});

test('access revocation and role changes take effect immediately and use optimistic locking',async()=>{
  const env=environment();const admin=client(env),chef=client(env,'chef');
  const member=(await admin.call('/api/staff','POST',{name:'Pizzaiolo',email:'chef@example.com',role:'kitchen'})).body.member;
  assert.equal((await chef.call('/api/orders?scope=kitchen')).status,200);
  assert.equal((await chef.call('/api/staff/'+member.id,'PATCH',{role:'admin',active:true,version:member.version})).status,403);
  const revoke=await admin.call('/api/staff/'+member.id,'PATCH',{role:'kitchen',active:false,version:member.version});assert.equal(revoke.status,200);
  assert.equal((await chef.call('/api/orders?scope=kitchen')).status,403);
  assert.equal((await admin.call('/api/staff/'+member.id,'PATCH',{role:'admin',active:true,version:member.version})).status,409);
  const next=await admin.call('/api/staff/'+member.id,'PATCH',{role:'tables',active:true,version:revoke.body.member.version});assert.equal(next.status,200);
  assert.equal((await chef.call('/api/orders?scope=kitchen')).status,403);
  assert.equal((await chef.call('/api/session','POST',{table:20})).status,201);
  assert.equal((await admin.call('/api/staff/owner','PATCH',{role:'tables',active:false,version:1})).status,403);
  assert.equal((await admin.call('/api/staff','POST',{name:'Duplicate',email:'CHEF@example.com',role:'admin'})).status,409);
});

test('table sessions expire on the server and forged table/session identifiers cannot change routing',async()=>{
  const env=environment();const {c,session}=await readyClient(env);const guest=client(env,'');guest.cookie=c.cookie;
  assert.equal((await guest.call('/api/orders','POST',payload(session,{sessionId:crypto.randomUUID()}))).status,409);
  env.DB.sql.prepare('UPDATE table_sessions SET created_at = ? WHERE id = ?').run(new Date(Date.now()-13*3600000).toISOString(),session.id);
  assert.equal((await guest.call('/api/bootstrap')).body.session,null);
  assert.equal((await guest.call('/api/orders','POST',payload(session))).status,409);
});
