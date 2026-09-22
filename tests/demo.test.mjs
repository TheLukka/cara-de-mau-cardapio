import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const context=vm.createContext({URLSearchParams});vm.runInContext(readFileSync(new URL('../demo/engine.js',import.meta.url),'utf8'),context);
const engine=context.CdmDemoEngine;
const menu=JSON.parse(readFileSync(new URL('../public/menu.js',import.meta.url),'utf8').match(/const MENU\s*=\s*(\[[\s\S]*\]);?/)[1]);
function demo(){const state=engine.initial();const ctx={role:'tables',menu,now:()=>new Date().toISOString(),uuid:()=>crypto.randomUUID()};return {state,ctx,call(path,method='GET',data={}){try{return engine.handle(path,method,data,state,ctx);}catch(e){return {status:e.status||500,body:{error:e.message}};}}};}
function setup(){const d=demo();const session=d.call('/api/session','POST',{table:82}).body.session;d.ctx.role=null;return {...d,session,input:()=>({sessionId:session.id,requestId:crypto.randomUUID(),items:[{id:1,quantity:2},{id:3,quantity:2}],note:''})};}
test('demo accepts one request per table and requires explicit kitchen authorization',()=>{
 const d=setup();const first=d.call('/api/orders','POST',d.input());assert.equal(first.status,201);assert.equal(first.body.order.status,'received');
 assert.equal(d.call('/api/orders','POST',d.input()).status,409);
 assert.equal(d.call('/api/orders/1/status','PATCH',{status:'preparing',expectedStatus:'received'}).status,401);
 d.ctx.role='tables';assert.equal(d.call('/api/orders?scope=kitchen').status,403);
 d.ctx.role='kitchen';assert.equal(d.call('/api/orders/1/status','PATCH',{status:'ready',expectedStatus:'received'}).status,409);
 for(const [from,to] of [['received','preparing'],['preparing','ready'],['ready','delivered']])assert.equal(d.call('/api/orders/1/status','PATCH',{status:to,expectedStatus:from}).status,200);
 d.ctx.role=null;assert.equal(d.call('/api/orders','POST',d.input()).status,201);
});
test('demo enforces adjustable limits and pause while preserving idempotent confirmations',()=>{
 const d=setup();assert.equal(d.call('/api/orders','POST',{...d.input(),items:[{id:1,quantity:7}]}).status,400);
 assert.equal(d.call('/api/orders','POST',{...d.input(),items:[1,2,3,4].map(id=>({id,quantity:1}))}).status,400);
 const input=d.input();d.call('/api/orders','POST',input);d.ctx.role='kitchen';
 assert.equal(d.call('/api/demo/settings','PATCH',{accepting:false}).status,200);
 assert.equal(d.call('/api/orders','POST',input).status,200);assert.equal(d.state.orders.length,1);
 d.call('/api/orders/1/status','PATCH',{status:'cancelled',expectedStatus:'received'});
 d.ctx.role=null;assert.equal(d.call('/api/orders','POST',d.input()).status,409);
 d.ctx.role='admin';assert.equal(d.call('/api/demo/settings','PATCH',{accepting:true,maxFlavors:1,maxSlices:2}).status,200);
 d.ctx.role=null;assert.equal(d.call('/api/orders','POST',d.input()).status,400);
 assert.equal(d.call('/api/orders','POST',{...d.input(),items:[{id:1,quantity:2}]}).status,201);
});
test('new table setup does not bypass the pending request for that table; other tables can request',()=>{
 const d=setup();d.call('/api/orders','POST',d.input());d.ctx.role='tables';
 const repeated=d.call('/api/session','POST',{table:82}).body.session;
 assert.equal(d.call('/api/orders','POST',{...d.input(),sessionId:repeated.id}).status,409);
 const other=d.call('/api/session','POST',{table:83}).body.session;
 assert.equal(d.call('/api/orders','POST',{...d.input(),sessionId:other.id}).status,201);
 d.ctx.role='kitchen';assert.equal(d.call('/api/orders?scope=kitchen').body.orders.length,2);
});
