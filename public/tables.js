(async () => {
  'use strict';
  const $=id=>document.getElementById(id),{api,start}=window.CdmTeam;
  const KEY='cara-de-mau:pedido-rascunho:v1',FAVORITES='cara-de-mau:quero-provar:v1';
  let current=null,busy=false,ready=false;
  function error(message){$('team-error').textContent=message;$('team-error').hidden=false;}
  function render(){
    $('current-title').textContent=current?`Mesa ${current.table}`:'Mesa não configurada';
    $('tablet-status').textContent=current?'Os próximos pedidos deste aparelho serão vinculados a esta mesa.':'Informe o número da mesa para preparar este tablet.';
    $('new-attendance-check').hidden=!current;$('confirm-new-attendance').required=!!current;
    $('save-tablet').textContent=busy?'Salvando…':current?'Iniciar novo atendimento · teste':'Vincular mesa · teste';
    $('save-tablet').disabled=!ready||busy;
    ['open-table-menu','leave-tablet','tablet-exit-help'].forEach(id=>$(id).hidden=!current);
  }
  function syncDraft(next,reset){
    let draft=null;
    try{draft=JSON.parse(localStorage.getItem(KEY)||'null');}catch{}
    try{
      if(reset||(draft?.sessionId&&draft.sessionId!==next.id)){localStorage.removeItem(FAVORITES);draft=null;}
      if(!draft||typeof draft!=='object')draft={items:{},note:'',pending:null};
      draft.sessionId=next.id;localStorage.setItem(KEY,JSON.stringify(draft));
      return true;
    }catch{return false;}
  }
  $('tablet-form').addEventListener('submit',async event=>{
    event.preventDefault();if(!ready||busy)return;
    if(current&&!$('confirm-new-attendance').checked){error('Confirme o início do novo atendimento para limpar as escolhas anteriores.');return;}
    // A lost order confirmation must be reconciled before changing the table.
    let draft=null;try{draft=JSON.parse(localStorage.getItem(KEY)||'null');}catch{}
    if(draft?.pending){error('Há um pedido com confirmação pendente. Abra o cardápio e confira esse pedido antes de mudar o atendimento.');return;}
    busy=true;render();$('team-error').hidden=true;$('tablet-confirmation').hidden=true;
    try{
      const result=await api('/api/session',{method:'POST',body:JSON.stringify({table:$('tablet-number').value})});
      const stored=syncDraft(result.session,!!current);current=result.session;$('tablet-number').value=current.table;$('confirm-new-attendance').checked=false;
      $('tablet-confirmation').textContent=`Mesa ${current.table} vinculada com sucesso. Abra o cardápio para testar o pedido por fatias.`;$('tablet-confirmation').hidden=false;
      if(!stored)error('A mesa foi salva, mas o navegador não conseguiu limpar as escolhas locais. Confira o carrinho antes de continuar.');
    }catch(e){error(e.message);}
    finally{busy=false;render();}
  });
  try{await start();const value=await api('/api/bootstrap');current=value.session;ready=true;$('tablet-number').value=current?.table||'';render();}
  catch(e){error(e.message);$('current-title').textContent='Conexão indisponível';$('tablet-status').textContent='Volte ao LOGIN para renovar seu acesso e tente novamente.';}
})();
