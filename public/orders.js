(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const KEY='cara-de-mau:pedido-rascunho:v1';
  const flavors=new Map(MENU.map(p=>[p.id,p]));
  const statusNames={received:'Recebido',preparing:'Em preparo',ready:'Pronto para entrega',delivered:'Entregue',cancelled:'Cancelado'};
  let currentSession=null,ready=false,busy=false,history=[],success=null,storageOK=true;
  let draft={sessionId:null,items:{},note:'',pending:null};
  const quantityWord=n=>`${n} ${n===1?'fatia':'fatias'}`;
  const time=value=>new Date(value).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Sao_Paulo'});
  const allDialogs=[$('cart-dialog'),$('table-dialog'),$('history-dialog')];
  const triggers=new Map();
  try {
    const saved=JSON.parse(localStorage.getItem(KEY)||'null');
    if(saved&&typeof saved==='object'&&saved.items&&typeof saved.items==='object'){
      draft.sessionId=typeof saved.sessionId==='string'?saved.sessionId:null;
      Object.entries(saved.items).forEach(([id,n])=>{if(flavors.has(Number(id))&&Number.isInteger(n)&&n>0&&n<=99)draft.items[id]=n;});
      draft.note=typeof saved.note==='string'?saved.note.slice(0,200):'';
      if(saved.pending&&typeof saved.pending.requestId==='string'&&Array.isArray(saved.pending.items))draft.pending=saved.pending;
    }
  }catch{storageOK=false;}
  function persist(){try{localStorage.setItem(KEY,JSON.stringify(draft));storageOK=true;}catch{storageOK=false;}}
  function slices(){return Object.values(draft.items).reduce((a,b)=>a+b,0);}
  function clearError(){$('cart-error').hidden=true;}
  function error(message){$('cart-error').textContent=message;$('cart-error').hidden=false;}
  async function api(path,options={}){
    const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),15000);
    try {
      const response=await fetch(path,{...options,credentials:'same-origin',cache:'no-store',signal:controller.signal,headers:options.body?{'Content-Type':'application/json'}:undefined});
      const type=response.headers.get('content-type')||'';
      if(!type.includes('application/json'))throw new Error('Não foi possível confirmar a conexão. Recarregue a página ou tente novamente.');
      const value=await response.json();
      if(!response.ok){const failure=new Error(value.error||'Não foi possível concluir.');failure.status=response.status;throw failure;}
      return value;
    }catch(failure){if(failure.name==='AbortError')throw new Error('A confirmação demorou. Tente novamente: o mesmo pedido será conferido, sem criar uma cópia.');throw failure;}
    finally{clearTimeout(timer);}
  }
  function show(dialog){triggers.set(dialog,document.activeElement);dialog.showModal();document.body.classList.add('dialog-open');}
  allDialogs.forEach(dialog=>{
    dialog.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))document.body.classList.remove('dialog-open');const trigger=triggers.get(dialog);if(trigger?.isConnected&&!trigger.hidden)trigger.focus();});
    dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
  });
  function stepper(id,n){const name=esc(flavors.get(id).name);return `<div class="slice-stepper" aria-label="Quantidade de ${name}"><button type="button" data-slice="${id}" data-delta="-1" aria-label="Retirar uma fatia de ${name}" ${!n||busy||draft.pending?'disabled':''}>−</button><output aria-label="${n} fatias de ${name}">${n}</output><button type="button" data-slice="${id}" data-delta="1" aria-label="Adicionar uma fatia de ${name}" ${n>=99||busy||draft.pending?'disabled':''}>+</button></div>`;}
  MENU.forEach(p=>{const footer=document.createElement('div');footer.className='slice-control';footer.dataset.flavor=p.id;document.querySelector(`.pizza-card[data-id="${p.id}"]`).appendChild(footer);});
  function renderCards(){
    document.querySelectorAll('[data-flavor]').forEach(el=>{
      const id=Number(el.dataset.flavor),n=draft.items[id]||0;
      el.innerHTML=n?`<span class="slice-label">No pedido <strong>${quantityWord(n)}</strong></span>${stepper(id,n)}`:`<button type="button" class="add-slice" data-slice="${id}" data-delta="1" ${busy||draft.pending?'disabled':''}><span>Adicionar fatia</span><span aria-hidden="true">+</span></button>`;
      el.closest('.pizza-card').classList.toggle('in-cart',n>0);
    });
  }
  function renderSummary(){
    const total=slices(),count=Object.keys(draft.items).length;
    document.querySelectorAll('[data-cart-count]').forEach(el=>el.textContent=total);
    document.querySelector('.cart-bar').hidden=total===0&&!draft.pending;
    $('cart-bar-summary').textContent=`${quantityWord(total)} · ${count} ${count===1?'sabor':'sabores'}`;
    document.body.classList.toggle('has-cart',total>0||!!draft.pending);
    $('table-label').textContent=currentSession?`Mesa ${currentSession.table}`:ready?'Não configurada':'Conectando…';
    $('configure-table').textContent=currentSession?'Área da equipe':'Configurar mesa';
    $('configure-table').disabled=busy||!!draft.pending;
    $('checkout-table').textContent=currentSession?`mesa ${currentSession.table}`:'mesa não configurada';
    $('checkout-configure').hidden=!!currentSession;
    $('history-count').textContent=history.length;
  }
  function renderCart(){
    const items=Object.entries(draft.items),total=slices();
    $('order-success').hidden=!success;
    $('cart-items').hidden=!!success;
    $('cart-extras').hidden=!items.length||!!success;
    if(success){
      $('order-success').innerHTML=`<div class="success-seal" aria-hidden="true">✓</div><p class="success-kicker">PEDIDO DE TESTE REGISTRADO</p><h3>Pedido #${esc(success.number)}</h3><p><strong>Mesa ${esc(success.table)}</strong> · ${quantityWord(success.totalSlices)} · ${time(success.createdAt)}</p><p>Você pode acompanhar este pedido em “Meus pedidos” e no painel da cozinha.</p><div class="success-note">Este teste não solicita o preparo das pizzas.<br>A impressão automática ainda não está conectada.</div><button type="button" class="secondary-button" id="success-history">Ver meus pedidos</button>`;
    }else if(!items.length){
      $('cart-items').innerHTML='<div class="cart-empty"><span aria-hidden="true">⚓</span><h3>Qual vai ser a próxima fatia?</h3><p>Adicione os sabores que deseja pedir.</p></div>';
    }else{
      $('cart-items').innerHTML=items.map(([key,n])=>{const p=flavors.get(Number(key));return `<article class="cart-item"><div><h3>${esc(p.name)}</h3><p>${esc(p.translation)}</p></div><div class="cart-item-actions">${stepper(p.id,n)}<button type="button" class="remove-item" data-remove-slice="${p.id}" ${busy||draft.pending?'disabled':''} aria-label="Remover ${esc(p.name)} do pedido">Remover</button></div></article>`;}).join('');
    }
    $('order-note').value=draft.note;$('order-note').disabled=busy||!!draft.pending;
    $('cart-total').textContent=quantityWord(total);
    const submit=$('submit-order');submit.hidden=!!success;
    submit.disabled=busy||!ready||(!total&&!draft.pending);
    submit.textContent=busy?'Conferindo pedido…':draft.pending?'Conferir e tentar novamente':!currentSession?'Configurar mesa para continuar':`Confirmar ${quantityWord(total)} · teste`;
    $('checkout-hint').textContent=success?'Seu pedido foi salvo no ambiente de teste.':draft.pending?'A confirmação ficou pendente. Vamos conferir o mesmo pedido antes de reenviar.':!storageOK?'Este navegador não mantém o rascunho. Evite fechar a página antes da confirmação.':'Revise a mesa e as fatias. Este pedido é apenas um teste.';
    renderSummary();
  }
  function renderAll(){renderCards();renderSummary();renderCart();}
  function openCart(){if(!draft.pending&&slices())success=null;renderCart();show($('cart-dialog'));}
  function openTable(){
    if(draft.pending){openCart();error('Confira o pedido pendente antes de iniciar outro atendimento.');return;}
    show($('table-dialog'));$('table-login-link').focus();
  }
  function change(id,delta,remove=false){
    if(busy||draft.pending||!flavors.has(id))return;
    const n=remove?0:Math.min(99,Math.max(0,(draft.items[id]||0)+delta));
    if(n)draft.items[id]=n;else delete draft.items[id];
    success=null;clearError();persist();renderAll();
    // Restore keyboard focus after replacing the quantity controls.
    const scope=$('cart-dialog').open?$('cart-items'):document.querySelector(`[data-flavor="${id}"]`);
    const button=scope?.querySelector(`[data-slice="${id}"][data-delta="${delta<0?'-1':'1'}"]:not([disabled])`)||scope?.querySelector('button:not([disabled])');
    button?.focus({preventScroll:true});
  }
  function recordSuccess(order){
    success=order;draft={sessionId:currentSession?.id||null,items:{},note:'',pending:null};persist();
    history=[order,...history.filter(x=>x.id!==order.id)];clearError();renderAll();
  }
  async function loadHistory(){const value=await api('/api/orders');history=value.orders;renderSummary();return history;}
  function historyMarkup(){
    if(!currentSession)return '<div class="cart-empty"><h3>Configure a mesa primeiro</h3><p>Os pedidos deste atendimento aparecerão aqui.</p></div>';
    if(!history.length)return '<div class="cart-empty"><h3>Nenhum pedido por aqui</h3><p>Escolha os sabores e confirme seu primeiro pedido de teste.</p></div>';
    return history.map(order=>`<article class="history-order"><div class="history-heading"><strong>#${esc(order.number)} · Mesa ${esc(order.table)}</strong><time>${time(order.createdAt)}</time></div><span class="status-pill ${order.status}">${statusNames[order.status]}</span><ul>${order.items.map(item=>`<li><strong>${item.quantity}×</strong> ${esc(item.name)}</li>`).join('')}</ul>${order.note?`<p class="order-observation">${esc(order.note)}</p>`:''}<p class="history-total">${quantityWord(order.totalSlices)} · pedido de teste</p></article>`).join('');
  }
  async function openHistory(){
    show($('history-dialog'));$('order-history').innerHTML='<p>Carregando pedidos…</p>';
    try{await loadHistory();$('order-history').innerHTML=historyMarkup();}catch(e){$('order-history').textContent=e.message;}
  }
  async function submit(){
    if(busy||!ready)return;if(!currentSession){openTable();return;}
    if(!draft.pending&&slices()===0)return;
    busy=true;clearError();
    if(!draft.pending){draft.pending={requestId:crypto.randomUUID(),sessionId:currentSession.id,items:Object.entries(draft.items).map(([id,quantity])=>({id:Number(id),quantity})),note:draft.note.trim()};persist();}
    renderAll();
    try{
      const value=await api('/api/orders',{method:'POST',body:JSON.stringify(draft.pending)});
      recordSuccess(value.order);
    }catch(e){
      // A 4xx is a definitive rejection. Network errors and 5xx may have committed:
      // keep the exact request ID and payload for a safe retry, including on reload.
      if(e.status>=400&&e.status<500){draft.pending=null;persist();}
      error(e.message);
    }finally{busy=false;renderAll();}
  }
  document.addEventListener('click',event=>{
    const slice=event.target.closest('[data-slice]');if(slice){change(Number(slice.dataset.slice),Number(slice.dataset.delta));return;}
    const remove=event.target.closest('[data-remove-slice]');if(remove){change(Number(remove.dataset.removeSlice),0,true);return;}
    if(event.target.closest('[data-open-cart]'))openCart();
    if(event.target.closest('[data-close-order]'))$('cart-dialog').close();
    if(event.target.closest('[data-close-table]'))$('table-dialog').close();
    if(event.target.closest('[data-close-history]'))$('history-dialog').close();
    if(event.target.closest('#success-history')){$('cart-dialog').close();openHistory();}
  });
  $('configure-table').addEventListener('click',openTable);$('checkout-configure').addEventListener('click',openTable);
  $('open-history').addEventListener('click',openHistory);$('submit-order').addEventListener('click',submit);
  $('order-note').addEventListener('input',event=>{draft.note=event.target.value;persist();});
  window.addEventListener('online',()=>{if(!ready)bootstrap();});
  window.addEventListener('storage',event=>{
    if(event.key===KEY&&event.newValue!==JSON.stringify(draft)){
      // Avoid two tabs silently editing and submitting different snapshots.
      ready=false;renderCart();error('O pedido mudou em outra aba. Recarregue esta página para continuar.');
    }
  });
  async function bootstrap(){
    try{
      const value=await api('/api/bootstrap');currentSession=value.session;ready=true;
      if(draft.sessionId&&draft.sessionId!==currentSession?.id){draft={sessionId:currentSession?.id||null,items:{},note:'',pending:null};persist();}
      else{draft.sessionId=currentSession?.id||null;persist();}
      await loadHistory();
      if(draft.pending){const found=history.find(order=>order.requestId===draft.pending.requestId);if(found)recordSuccess(found);}
      renderAll();
    }catch(e){ready=false;renderAll();$('table-label').textContent='Conexão indisponível';error(e.message);}
  }
  renderAll();bootstrap();
  setInterval(async()=>{if(document.visibilityState==='visible'&&$('history-dialog').open){try{await loadHistory();$('order-history').innerHTML=historyMarkup();}catch{}}},15000);
})();
