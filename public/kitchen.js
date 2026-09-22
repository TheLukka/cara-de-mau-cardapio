(() => {
  'use strict';
  const $=id=>document.getElementById(id),esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const names={received:'Recebido',preparing:'Em preparo',ready:'Pronto para entrega',delivered:'Entregue',cancelled:'Cancelado'};
  const next={received:['preparing','Iniciar preparo'],preparing:['ready','Marcar como pronto'],ready:['delivered','Confirmar entrega']};
  let orders=[],filter='active',loading=false,changing=new Set(),cancelId=null,toastTimer;
  const time=value=>new Date(value).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Sao_Paulo'});
  const date=value=>new Date(value).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',timeZone:'America/Sao_Paulo'});
  async function api(path,options={}){
    const response=await fetch(path,{...options,credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(15000),headers:options.body?{'Content-Type':'application/json'}:undefined});
    if(!response.headers.get('content-type')?.includes('application/json'))throw new Error('A conexão precisa ser renovada. Recarregue esta página.');
    const value=await response.json();if(!response.ok){if([401,403].includes(response.status)){orders=[];render();$('print-ticket').innerHTML='';location.replace('/login?area=cozinha');}throw new Error(value.error||'Não foi possível atualizar a fila.');}return value;
  }
  function notify(message){clearTimeout(toastTimer);$('toast').textContent=message;$('toast').classList.add('show');toastTimer=setTimeout(()=>$('toast').classList.remove('show'),3000);}
  function render(){
    ['received','preparing','ready'].forEach(status=>$(status+'-count').textContent=orders.filter(o=>o.status===status).length);
    const pending=orders.filter(o=>['received','preparing'].includes(o.status));$('pending-slices').textContent=pending.reduce((n,o)=>n+o.totalSlices,0);
    document.querySelectorAll('[data-status]').forEach(button=>{button.classList.toggle('active',button.dataset.status===filter);button.setAttribute('aria-pressed',String(button.dataset.status===filter));});
    const visible=orders.filter(o=>filter==='active'?!!next[o.status]:filter==='finished'?!next[o.status]:o.status===filter).sort((a,b)=>filter==='finished'?b.id-a.id:a.id-b.id);
    $('orders-queue').innerHTML=visible.length?visible.map(o=>`<article class="kitchen-order" data-order="${o.id}"><div class="kitchen-order-header"><div><span class="order-number">PEDIDO #${o.number}</span><h2>Mesa ${esc(o.table)}</h2></div><div><span class="status-pill ${o.status}">${names[o.status]}</span><time>${date(o.createdAt)} · ${time(o.createdAt)}</time></div></div><ul class="ticket-items">${o.items.map(item=>`<li><strong>${item.quantity}<small>fatias</small></strong><span>${esc(item.name)}<small>${esc(item.flavor)}</small></span></li>`).join('')}</ul>${o.note?`<p class="order-observation">${esc(o.note)}</p>`:''}<div class="kitchen-order-total"><span>${o.totalSlices} fatias · ${o.items.length} sabores</span><small>TESTE</small></div><div class="kitchen-order-actions">${next[o.status]?`<button type="button" class="primary-button" data-advance="${o.id}" ${changing.has(o.id)?'disabled':''}>${changing.has(o.id)?'Salvando…':next[o.status][1]}</button>`:''}<button type="button" class="secondary-button" data-print="${o.id}">Imprimir comanda de teste</button>${next[o.status]?`<button type="button" class="cancel-order" data-cancel="${o.id}" ${changing.has(o.id)?'disabled':''}>Cancelar</button>`:''}</div></article>`).join(''):'<div class="queue-empty"><span aria-hidden="true">⚓</span><h2>Nenhum pedido nesta fila</h2><p>Os pedidos confirmados no cardápio aparecerão aqui.</p><a href="/">Abrir cardápio →</a></div>';
    const totals=new Map();pending.forEach(o=>o.items.forEach(item=>{let row=totals.get(item.id);if(!row){row={name:item.name,quantity:0,tables:new Map()};totals.set(item.id,row);}row.quantity+=item.quantity;row.tables.set(o.table,(row.tables.get(o.table)||0)+item.quantity);}));
    $('flavor-totals').innerHTML=totals.size?[...totals.values()].sort((a,b)=>b.quantity-a.quantity).map(item=>`<div class="flavor-total"><div><strong>${esc(item.name)}</strong><span>${item.quantity}</span></div><small>${[...item.tables].map(([table,n])=>`Mesa ${esc(table)}: ${n}`).join(' · ')}</small></div>`).join(''):'<p class="summary-empty">Nenhuma fatia aguardando preparo.</p>';
  }
  async function refresh(){
    if(loading||changing.size)return;loading=true;$('refresh-orders').disabled=true;
    try{const value=await api('/api/orders?scope=kitchen');orders=value.orders;render();$('kitchen-error').hidden=true;$('connection-state').textContent=`Atualizado às ${time(new Date())}`;}
    catch(e){$('kitchen-error').textContent=e.message;$('kitchen-error').hidden=false;$('connection-state').textContent='Conexão indisponível';if(!orders.length)$('orders-queue').innerHTML='<div class="queue-empty"><h2>Não foi possível carregar</h2><p>Tente atualizar a fila novamente.</p></div>';}
    finally{loading=false;$('refresh-orders').disabled=false;}
  }
  async function update(id,status){
    const order=orders.find(o=>o.id===id);if(!order||changing.has(id))return;
    changing.add(id);render();
    try{const value=await api(`/api/orders/${id}/status`,{method:'PATCH',body:JSON.stringify({status,expectedStatus:order.status})});orders=orders.map(o=>o.id===id?value.order:o);notify(`Pedido #${order.number}: ${names[status].toLowerCase()}.`);}
    catch(e){$('kitchen-error').textContent=e.message;$('kitchen-error').hidden=false;}
    finally{changing.delete(id);render();}
  }
  function print(order){
    $('print-ticket').innerHTML=`<div class="receipt"><h1>CARA DE MAU</h1><h2>COMANDA DE TESTE</h2><p class="receipt-warning">NÃO PRODUZIR</p><hr><h2>MESA ${esc(order.table)}</h2><p>Pedido #${order.number}<br>${date(order.createdAt)} · ${time(order.createdAt)}</p><hr>${order.items.map(item=>`<p class="receipt-item"><strong>${item.quantity} FATIA${item.quantity>1?'S':''} — ${esc(item.name)}</strong><br>${esc(item.flavor)}</p>`).join('')}${order.note?`<hr><p>OBS.: ${esc(order.note)}</p>`:''}<hr><strong>TOTAL: ${order.totalSlices} FATIAS</strong><p>Impressão manual de teste.</p></div>`;
    // Opening the print dialog is not proof that a physical receipt was printed.
    window.print();
  }
  document.addEventListener('click',event=>{
    const tab=event.target.closest('[data-status]');if(tab){filter=tab.dataset.status;render();return;}
    const advance=event.target.closest('[data-advance]');if(advance){const id=Number(advance.dataset.advance),o=orders.find(x=>x.id===id);if(o&&next[o.status])update(id,next[o.status][0]);return;}
    const cancel=event.target.closest('[data-cancel]');if(cancel){cancelId=Number(cancel.dataset.cancel);const o=orders.find(x=>x.id===cancelId);$('cancel-description').textContent=`Pedido #${o.number}, mesa ${o.table}, ${o.totalSlices} fatias. O cancelamento fica registrado no histórico.`;$('cancel-dialog').showModal();return;}
    const button=event.target.closest('[data-print]');if(button){const o=orders.find(x=>x.id===Number(button.dataset.print));if(o)print(o);}
  });
  $('keep-order').addEventListener('click',()=>$('cancel-dialog').close());
  $('confirm-cancel').addEventListener('click',()=>{const id=cancelId;$('cancel-dialog').close();if(id)update(id,'cancelled');});
  $('refresh-orders').addEventListener('click',refresh);window.addEventListener('online',refresh);
  setInterval(()=>{if(document.visibilityState==='visible'&&!$('cancel-dialog').open)refresh();},8000);window.CdmTeam.start().then(refresh).catch(e=>{$('kitchen-error').textContent=e.message;$('kitchen-error').hidden=false;});
})();
