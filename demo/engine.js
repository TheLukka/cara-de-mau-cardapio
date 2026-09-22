/* Presentation simulator only. No authentication or shared server database. */
(() => {
  'use strict';
  class DemoError extends Error{constructor(status,message){super(message);this.status=status;}}
  const roles=['admin','kitchen','tables'];
  const active=order=>['received','preparing','ready'].includes(order.status);
  const fail=(status,message)=>{throw new DemoError(status,message);};
  function initial(){return {schema:1,orders:[],sessions:[],sessionId:null,config:{maxFlavors:3,maxSlices:6,accepting:true},members:[{id:'owner',name:'Administrador da demonstração',email:'admin@exemplo.invalid',role:'admin',active:true,version:1,owner:true,connected:true}]};}
  function handle(path,method,input,state,context){
    const role=roles.includes(context.role)?context.role:null;
    const requireRole=allowed=>{if(!role)fail(401,'Escolha um perfil na demonstração.');if(!allowed.includes(role))fail(403,'Este perfil da demonstração não tem essa permissão.');};
    const now=context.now(),current=state.sessions.find(s=>s.id===state.sessionId&&s.active&&Date.parse(s.createdAt)>Date.parse(now)-43200000)||null;
    const answer=(body,status=200)=>({body,status});
    const [route,query='']=path.split('?');
    if(route==='/api/auth/me'&&method==='GET')return answer({signedIn:!!role,email:role?'equipe@exemplo.invalid':null,staff:role?{id:role==='admin'?'owner':role,name:{admin:'Administrador da demonstração',kitchen:'Pizzaiolo da demonstração',tables:'Configuração de mesas'}[role],email:'equipe@exemplo.invalid',role,active:true,owner:role==='admin',version:1}:null});
    if(route==='/api/bootstrap'&&method==='GET')return answer({mode:'demo',automaticPrinting:false,session:current,config:state.config});
    if(route==='/api/demo/settings'&&method==='GET')return answer({config:state.config});
    if(route==='/api/demo/settings'&&method==='PATCH'){
      requireRole(['admin','kitchen']);
      if(typeof input.accepting!=='boolean')fail(400,'Informe se as solicitações estão abertas.');
      if(role==='admin'){
        if(!Number.isInteger(input.maxFlavors)||input.maxFlavors<1||input.maxFlavors>10||!Number.isInteger(input.maxSlices)||input.maxSlices<1||input.maxSlices>30)fail(400,'Use de 1 a 10 sabores e de 1 a 30 fatias nesta simulação.');
        state.config.maxFlavors=input.maxFlavors;state.config.maxSlices=input.maxSlices;
      }
      state.config.accepting=input.accepting;return answer({config:state.config});
    }
    if(route==='/api/session'&&method==='POST'){
      requireRole(['admin','tables']);const table=String(input.table??'').trim();
      if(!/^\d{1,4}$/.test(table)||Number(table)<1)fail(400,'Informe uma mesa de 1 a 9999.');
      if(current)current.active=false;
      const session={id:context.uuid(),table:String(Number(table)),createdAt:now,active:true};state.sessions.push(session);state.sessionId=session.id;
      return answer({session},201);
    }
    if(route==='/api/orders'&&method==='GET'){
      if(new URLSearchParams(query).get('scope')==='kitchen'){requireRole(['admin','kitchen']);return answer({orders:state.orders.slice().reverse(),mode:'demo',automaticPrinting:false});}
      return answer({orders:current?state.orders.filter(o=>o.sessionId===current.id).reverse():[]});
    }
    if(route==='/api/orders'&&method==='POST'){
      if(!current||input.sessionId!==current.id)fail(409,'Configure a mesa desta demonstração antes de continuar.');
      if(typeof input.requestId!=='string'||! /^[a-f0-9-]{36}$/.test(input.requestId))fail(400,'Identificação inválida da solicitação.');
      if(!Array.isArray(input.items)||!input.items.length||input.items.length>120)fail(400,'Escolha pelo menos um sabor.');
      if(typeof input.note!=='string'||input.note.length>200)fail(400,'Use até 200 caracteres na observação.');
      const seen=new Set();let total=0;
      const items=input.items.map(item=>{
        const flavor=context.menu.find(p=>p.id===item.id);
        if(!flavor||seen.has(item.id)||!Number.isInteger(item.quantity)||item.quantity<1||item.quantity>99)fail(400,'Confira os sabores e as quantidades.');
        seen.add(item.id);total+=item.quantity;return {id:item.id,name:flavor.name,flavor:flavor.translation,quantity:item.quantity};
      }).sort((a,b)=>a.id-b.id);
      const note=input.note.trim(),previous=state.orders.find(o=>o.sessionId===current.id&&o.requestId===input.requestId);
      if(previous){if(JSON.stringify(previous.items)!==JSON.stringify(items)||previous.note!==note)fail(409,'Essa confirmação já pertence a outra solicitação.');return answer({order:previous,replayed:true});}
      if(!state.config.accepting)fail(409,'Novas solicitações estão pausadas pela equipe. O rodízio continua normalmente.');
      if(items.length>state.config.maxFlavors||total>state.config.maxSlices)fail(400,`Nesta proposta, escolha até ${state.config.maxFlavors} sabores e ${state.config.maxSlices} fatias por solicitação.`);
      if(state.orders.some(o=>o.table===current.table&&active(o)))fail(409,'Esta mesa já tem uma solicitação em andamento. Acompanhe em Meus pedidos antes de enviar outra.');
      const id=state.orders.reduce((n,o)=>Math.max(n,o.id),0)+1;
      const order={id,number:String(id).padStart(4,'0'),table:current.table,sessionId:current.id,requestId:input.requestId,items,note,totalSlices:total,status:'received',createdAt:now,updatedAt:now,mode:'demo',automaticPrinting:false};
      state.orders.push(order);return answer({order},201);
    }
    const change=route.match(/^\/api\/orders\/(\d+)\/status$/);
    if(change&&method==='PATCH'){
      requireRole(['admin','kitchen']);const order=state.orders.find(o=>o.id===Number(change[1]));if(!order)fail(404,'Solicitação não encontrada.');
      const next={received:['preparing','cancelled'],preparing:['ready','cancelled'],ready:['delivered','cancelled'],delivered:[],cancelled:[]};
      if(input.expectedStatus!==order.status||!next[order.status].includes(input.status))fail(409,'A solicitação mudou. Atualize a fila.');
      order.status=input.status;order.updatedAt=now;return answer({order});
    }
    if(route==='/api/staff'&&method==='GET'){requireRole(['admin']);return answer({members:state.members});}
    if(route==='/api/staff'&&method==='POST'){
      requireRole(['admin']);const email=String(input.email||'').trim().toLowerCase(),name=String(input.name||'').trim();
      if(name.length<2||name.length>80||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!roles.includes(input.role))fail(400,'Confira os dados fictícios e o perfil.');
      if(state.members.some(m=>m.email===email))fail(409,'E-mail já cadastrado nesta simulação.');
      const member={id:context.uuid(),name,email,role:input.role,active:true,version:1,owner:false,connected:false};state.members.push(member);return answer({member},201);
    }
    const memberRoute=route.match(/^\/api\/staff\/(.+)$/);
    if(memberRoute&&method==='PATCH'){
      requireRole(['admin']);const member=state.members.find(m=>m.id===memberRoute[1]);if(!member)fail(404,'Perfil não encontrado.');
      if(member.owner)fail(403,'O administrador principal está protegido nesta simulação.');
      if(!roles.includes(input.role)||typeof input.active!=='boolean')fail(400,'Perfil inválido.');
      if(input.version!==member.version)fail(409,'Atualize a lista antes de continuar.');
      member.role=input.role;member.active=input.active;member.version++;return answer({member});
    }
    fail(404,'Recurso indisponível nesta demonstração.');
  }
  globalThis.CdmDemoEngine={initial,handle,DemoError};
})();
