(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const destinations={admin:'/admin',cozinha:'/cozinha',mesas:'/mesas'};
  const required={admin:'admin',cozinha:'kitchen',mesas:'tables'};
  const titles={admin:'Administrador',kitchen:'Pizzaiolos',tables:'Configuração de mesas'};
  const area=new URLSearchParams(location.search).get('area');
  document.addEventListener('click',event=>{if(event.target.closest('a[aria-disabled="true"]'))event.preventDefault();});
  async function load(){
    $('retry-login').hidden=true;
    try{
      const response=await fetch('/api/auth/me',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(15000)});
      if(!response.headers.get('content-type')?.includes('application/json'))throw new Error('Use um dos botões abaixo para entrar com sua conta ChatGPT.');
      const data=await response.json();if(!response.ok)throw new Error(data.error||'Não foi possível conferir seu acesso.');
      $('switch-account').hidden=!data.signedIn;
      $('login-status').textContent=data.staff?`${data.staff.name} · ${titles[data.staff.role]}`:data.signedIn?'Conta ainda sem acesso à equipe':'Entre com sua conta ChatGPT';
      $('login-detail').textContent=data.staff?`Conta conectada: ${data.email||data.staff.email}`:data.signedIn?`Peça ao administrador para cadastrar o e-mail ${data.email||'da sua conta'} e liberar seu perfil.`:'O administrador libera seu perfil. Não é necessário criar outra senha para este site.';
      document.querySelectorAll('[data-login-area]').forEach(link=>{
        const allowed=data.staff&&(data.staff.role==='admin'||data.staff.role===link.dataset.requiredRole);
        if(allowed){link.href=destinations[link.dataset.loginArea];link.removeAttribute('target');link.removeAttribute('aria-disabled');}
        else if(data.signedIn){link.removeAttribute('href');link.setAttribute('aria-disabled','true');link.textContent='Acesso não liberado';}
        link.setAttribute('aria-current',String(link.dataset.loginArea===area));
      });
      if(destinations[area]&&data.staff&&(data.staff.role==='admin'||data.staff.role===required[area]))location.replace(destinations[area]);
    }catch(error){$('login-status').textContent='Não foi possível conferir a conta';$('login-detail').textContent=error.message;$('retry-login').hidden=false;}
  }
  $('retry-login').addEventListener('click',load);load();
})();
