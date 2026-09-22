(() => {
  'use strict';
  const KEY='cara-de-mau:demonstracao-rodizio:v1',ROLE='cara-de-mau:perfil-demo:v1';
  const params=new URLSearchParams(location.search),roles=['admin','kitchen','tables'];
  let storageError=null;
  try{if(roles.includes(params.get('perfil')))sessionStorage.setItem(ROLE,params.get('perfil'));if(params.has('sair'))sessionStorage.removeItem(ROLE);}catch{storageError='Este navegador está bloqueando o armazenamento. A demonstração precisa dele para simular os pedidos.';}
  function read(){
    if(storageError)throw new Error(storageError);
    const raw=localStorage.getItem(KEY);if(!raw)return CdmDemoEngine.initial();
    const state=JSON.parse(raw);if(state.schema!==1||!Array.isArray(state.orders)||!Array.isArray(state.members))throw new Error('Os dados locais da demonstração não puderam ser lidos. Use Reiniciar demonstração.');return state;
  }
  function response(value,status=200){return new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});}
  const originalFetch=window.fetch.bind(window);
  window.fetch=async(path,options={})=>{
    const url=new URL(typeof path==='string'?path:path.url,location.href);
    if(url.origin!==location.origin||!url.pathname.startsWith('/api/'))return originalFetch(path,options);
    const execute=()=>{
      try{
        const state=read(),method=options.method||'GET';
        const result=CdmDemoEngine.handle(url.pathname+url.search,method,options.body?JSON.parse(options.body):{},state,{role:sessionStorage.getItem(ROLE),menu:typeof MENU==='undefined'?[]:MENU,uuid:()=>crypto.randomUUID(),now:()=>new Date().toISOString()});
        if(method!=='GET'){localStorage.setItem(KEY,JSON.stringify(state));window.dispatchEvent(new Event('demochange'));}
        return response(result.body,result.status);
      }catch(error){return response({error:error.message||'Falha no armazenamento local da demonstração.'},error.status||503);}
    };
    // Serialize mutations across same-origin tabs where Web Locks is supported.
    if(options.method&&options.method!=='GET'&&navigator.locks)return navigator.locks.request(KEY,execute);
    return execute();
  };
  function mount(){
    const bar=document.createElement('aside');bar.className='demo-bar';bar.setAttribute('aria-label','Demonstração para avaliação');
    bar.innerHTML='<div class="shell"><div><strong>DEMONSTRAÇÃO PARA O TI</strong><span>Dados somente neste navegador. Perfis simulados. Não envia pedidos reais.</span></div><nav aria-label="Demonstração"><a href="/avaliacao">Entender a proposta</a><a href="/login">Trocar perfil</a><button type="button" id="reset-demo">Reiniciar demonstração</button></nav></div>';
    document.body.prepend(bar);
    document.getElementById('reset-demo').addEventListener('click',()=>{
      const dialog=document.createElement('dialog');dialog.className='small-dialog';dialog.innerHTML='<h2>Reiniciar a demonstração?</h2><p>Apaga as solicitações, mesas, perfis fictícios e escolhas de teste deste navegador.</p><div class="team-actions"><button type="button" class="secondary-button" data-keep-demo>Manter dados</button><button type="button" class="primary-button" data-clear-demo>Reiniciar</button></div>';document.body.append(dialog);dialog.showModal();
      dialog.querySelector('[data-keep-demo]').onclick=()=>{dialog.close();dialog.remove();};
      dialog.querySelector('[data-clear-demo]').onclick=()=>{try{[KEY,'cara-de-mau:pedido-rascunho:v1','cara-de-mau:quero-provar:v1'].forEach(k=>localStorage.removeItem(k));sessionStorage.removeItem(ROLE);location.assign('/login');}catch{dialog.querySelector('p').textContent='Não foi possível limpar o armazenamento. Verifique as opções do navegador.';}};
    });
    const content=document.querySelector('.table-strip');
    if(content){const note=document.createElement('div');note.className='shell rodizio-limits';note.id='rodizio-limits';note.setAttribute('role','status');content.after(note);}
    const area=document.body.dataset.area;
    if(['admin','kitchen'].includes(area)){
      const panel=document.createElement('section');panel.className='flow-controls team-panel';panel.setAttribute('aria-labelledby','flow-title');
      panel.innerHTML='<h2 id="flow-title">Controle das solicitações</h2><p>Regras propostas para a demonstração. A liberação de cada solicitação é manual.</p><p id="flow-state" role="status"></p>'+(area==='admin'?'<form id="flow-form"><label for="max-flavors">Máximo de sabores</label><input id="max-flavors" type="number" min="1" max="10" required><label for="max-slices">Máximo de fatias</label><input id="max-slices" type="number" min="1" max="30" required><button class="secondary-button" type="submit">Salvar limites da demonstração</button></form>':'')+'<button type="button" class="primary-button" id="toggle-requests">Carregando…</button><p id="flow-feedback" role="status"></p>';
      const heading=document.querySelector('.team-heading,.kitchen-heading');heading.after(panel);
      if(area==='admin')document.getElementById('flow-form').addEventListener('submit',async event=>{event.preventDefault();await update({maxFlavors:Number(document.getElementById('max-flavors').value),maxSlices:Number(document.getElementById('max-slices').value)});});
      document.getElementById('toggle-requests').addEventListener('click',async()=>{try{await update({accepting:!read().config.accepting});}catch(e){document.getElementById('flow-feedback').textContent=e.message;}});
    }
    async function update(changes){
      try{const current=read().config;const res=await fetch('/api/demo/settings',{method:'PATCH',body:JSON.stringify({...current,...changes})});const value=await res.json();if(!res.ok)throw new Error(value.error);document.getElementById('flow-feedback').textContent='Demonstração atualizada.';paint();}catch(e){document.getElementById('flow-feedback').textContent=e.message;}
    }
    function paint(){
      try{
        const {config}=read();const limit=document.getElementById('rodizio-limits');
        if(limit)limit.textContent=config.accepting?`Proposta em avaliação: até ${config.maxFlavors} sabores e ${config.maxSlices} fatias por solicitação. Uma solicitação em andamento por mesa. Sujeita à avaliação da equipe.`:'Novas solicitações pausadas pela equipe. O rodízio continua normalmente.';
        const status=document.getElementById('flow-state');if(status)status.textContent=`${config.accepting?'Recebimento aberto':'Recebimento pausado'} · até ${config.maxFlavors} sabores e ${config.maxSlices} fatias · uma solicitação em andamento por mesa.`;
        const toggle=document.getElementById('toggle-requests');if(toggle)toggle.textContent=config.accepting?'Pausar novas solicitações':'Reabrir solicitações';
        const flavors=document.getElementById('max-flavors'),slices=document.getElementById('max-slices');
        if(flavors&&document.activeElement!==flavors)flavors.value=config.maxFlavors;
        if(slices&&document.activeElement!==slices)slices.value=config.maxSlices;
      }catch(e){bar.querySelector('span').textContent=e.message;}
    }
    window.addEventListener('demochange',paint);window.addEventListener('storage',paint);paint();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
