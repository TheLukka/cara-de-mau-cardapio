(async () => {
  'use strict';
  const $=id=>document.getElementById(id),{api,escape:esc,roles,start}=window.CdmTeam;
  let self=null,members=[],busy=false,revokeId=null;
  const descriptions={admin:'Pode gerenciar a equipe, configurar mesas e operar a cozinha.',kitchen:'Pode consultar os pedidos, atualizar o preparo e imprimir comandas de teste.',tables:'Pode vincular tablets às mesas e iniciar atendimentos.'};
  function error(message){$('team-error').textContent=message;$('team-error').hidden=false;}
  function feedback(message){$('admin-feedback').textContent=message;$('admin-feedback').hidden=false;}
  function render(){
    $('staff-list').innerHTML=members.map(member=>{
      const locked=member.owner||member.id===self.id;
      return `<article class="staff-member"><div class="staff-member-top"><div><h3>${esc(member.name)}</h3><p class="staff-email">${esc(member.email)}</p></div><span class="member-label ${member.active?'':'inactive'}">${member.owner?'Principal':!member.active?'Desativado':member.connected?'Ativo':'Aguardando primeiro login'}</span></div>${locked?`<p class="field-help">${roles[member.role]} · ${member.owner?'acesso principal protegido':'sua conta'}</p>`:`<div class="staff-controls"><div><label for="role-${member.id}">Perfil</label><select id="role-${member.id}" ${busy?'disabled':''}>${Object.entries(roles).map(([value,label])=>`<option value="${value}" ${member.role===value?'selected':''}>${label}</option>`).join('')}</select></div><button type="button" class="secondary-button" data-save-member="${member.id}" ${busy?'disabled':''}>${member.active?'Salvar perfil':'Reativar'}</button>${member.active?`<button type="button" class="text-button" data-revoke-member="${member.id}" ${busy?'disabled':''}>Desativar</button>`:''}</div>`}</article>`;
    }).join('');
  }
  async function load(){const value=await api('/api/staff');members=value.members;render();}
  async function change(id,role,active){
    if(busy)return;const member=members.find(m=>m.id===id);if(!member)return;
    busy=true;render();$('team-error').hidden=true;$('admin-feedback').hidden=true;
    try{const value=await api('/api/staff/'+id,{method:'PATCH',body:JSON.stringify({role,active,version:member.version})});members=members.map(m=>m.id===id?value.member:m);feedback(active?'Perfil salvo. A permissão já está valendo.':'Acesso desativado. Os pedidos foram preservados.');}
    catch(e){error(e.message);if(e.status===409)await load().catch(()=>{});}
    finally{busy=false;render();}
  }
  $('staff-role').addEventListener('change',()=>$('role-description').textContent=descriptions[$('staff-role').value]);
  $('staff-form').addEventListener('submit',async event=>{
    event.preventDefault();if(busy||!self)return;busy=true;$('save-staff').disabled=true;$('save-staff').textContent='Salvando…';$('team-error').hidden=true;$('admin-feedback').hidden=true;
    try{
      await api('/api/staff',{method:'POST',body:JSON.stringify({name:$('staff-name').value,email:$('staff-email').value,role:$('staff-role').value})});
      $('staff-name').value='';$('staff-email').value='';feedback('Acesso cadastrado. A pessoa pode entrar pelo LOGIN com a própria conta, desde que também tenha acesso a esta prévia privada.');await load();
    }catch(e){error(e.message);}
    finally{busy=false;$('save-staff').disabled=false;$('save-staff').textContent='Liberar acesso';render();}
  });
  $('staff-list').addEventListener('click',event=>{
    const save=event.target.closest('[data-save-member]');if(save){const id=save.dataset.saveMember;change(id,$('role-'+id).value,true);return;}
    const revoke=event.target.closest('[data-revoke-member]');if(revoke&&!busy){revokeId=revoke.dataset.revokeMember;const member=members.find(m=>m.id===revokeId);$('revoke-description').textContent=`${member.name} perderá o acesso da equipe. O histórico de pedidos continuará salvo.`;$('revoke-dialog').showModal();}
  });
  $('keep-access').addEventListener('click',()=>$('revoke-dialog').close());
  $('confirm-revoke').addEventListener('click',()=>{const member=members.find(m=>m.id===revokeId);$('revoke-dialog').close();if(member)change(member.id,member.role,false);});
  $('reload-staff').addEventListener('click',async()=>{if(busy)return;try{$('team-error').hidden=true;await load();}catch(e){error(e.message);}});
  try{self=await start();await load();$('save-staff').disabled=false;}catch(e){error(e.message);}
})();
