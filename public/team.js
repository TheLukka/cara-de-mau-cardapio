(() => {
  'use strict';
  const roles={admin:'Administrador',kitchen:'Pizzaiolos',tables:'Configuração de mesas'};
  const routes={admin:'admin',kitchen:'cozinha',tables:'mesas'};
  const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  async function api(path,options={}){
    const response=await fetch(path,{...options,credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(15000),headers:options.body?{'Content-Type':'application/json'}:undefined});
    if(!response.headers.get('content-type')?.includes('application/json'))throw new Error('A conexão precisa ser renovada. Entre novamente pelo LOGIN.');
    const value=await response.json();
    if(!response.ok){const error=new Error(value.error||'Não foi possível concluir.');error.status=response.status;if([401,403].includes(response.status)&&!path.startsWith('/api/staff/'))location.replace('/login?area='+routes[document.body.dataset.area]);throw error;}
    return value;
  }
  async function start(){
    const value=await api('/api/auth/me');const member=value.staff,area=document.body.dataset.area;
    if(!member||(member.role!=='admin'&&member.role!==area)){location.replace('/login?area='+routes[area]);throw new Error('Entre com um perfil autorizado.');}
    document.querySelectorAll('[data-team-role]').forEach(link=>{link.hidden=!link.dataset.teamRole.split(' ').includes(member.role);if(link.getAttribute('href')===location.pathname)link.setAttribute('aria-current','page');});
    document.querySelectorAll('[data-team-logout]').forEach(link=>link.hidden=false);
    const label=document.getElementById('team-identity');if(label)label.textContent=`${member.name} · ${roles[member.role]}`;
    return member;
  }
  window.CdmTeam={api,escape,roles,start};
})();
