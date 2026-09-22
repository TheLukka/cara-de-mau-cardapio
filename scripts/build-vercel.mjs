import {cp,mkdir,readFile,readdir,rm,writeFile} from 'node:fs/promises';
import path from 'node:path';
const root=process.cwd(),output=path.join(root,'vercel-dist');
await rm(output,{recursive:true,force:true});await mkdir(output,{recursive:true});
await cp(path.join(root,'public'),output,{recursive:true});
for(const name of ['engine.js','demo.js','demo.css','login.html','avaliacao.html'])await cp(path.join(root,'demo',name),path.join(output,name));
const replace=(source,pairs)=>pairs.reduce((value,[from,to])=>value.replaceAll(from,to),source);
for(const name of (await readdir(output)).filter(n=>n.endsWith('.html'))){
  const file=path.join(output,name);let source=await readFile(file,'utf8');
  source=source.replace('</head>','<meta name="robots" content="noindex,nofollow"><link rel="stylesheet" href="/demo.css"></head>');
  // These classic deferred scripts run before any existing interface scripts.
  source=source.replace('<head>','<head><script src="/engine.js" defer></script><script src="/demo.js" defer></script>');
  source=source.replaceAll(/href="\/signout-with-chatgpt[^\"]*"/g,'href="/login?sair=1"');
  source=replace(source,[
    ['<strong>Ambiente de teste</strong>','<strong>Proposta para o rodízio</strong>'],
    ['Os pedidos não entram na produção do restaurante.','Solicitações sujeitas à avaliação da equipe.'],
    ['Os pedidos desta tela não entram na produção.','A equipe decide o que pode entrar no preparo.'],
    ['Seus sabores.<br><em>Fatia por fatia.</em>','Quer repetir?<br><em>Conte à tripulação.</em>'],
    ['Escolha, ajuste as fatias e revise seu pedido.','Solicite um sabor para repetir durante o rodízio.'],
    ['Escolha o sabor e a quantidade de fatias.','A equipe avalia conforme o fluxo do rodízio.'],
    ['Entre para configurar','Simular configuração'],
    ['Entrar para configurar','Simular configuração'],
    ['href="/login?area=mesas"','href="/mesas?perfil=tables"'],
    ['O administrador ou o responsável pelas mesas precisa entrar pelo LOGIN.','Nesta demonstração, escolha o perfil de configuração para simular esse acesso.'],
    ['Pedidos da cozinha','Solicitações do rodízio'],
    ['Aguardando preparo','Aguardando avaliação'],
    ['Fatias a preparar','Fatias solicitadas'],
    ['PREPARO EM CONJUNTO','DEMANDA AGRUPADA'],
    ['Fatias recebidas e em preparo, somadas por mesa.','Preferências por sabor e mesa. A soma ajuda a avaliar lotes e não autoriza o preparo.'],
    ['Use “Imprimir comanda de teste” para abrir a impressão pelo navegador.','Após autorizar uma solicitação, “Imprimir comanda de teste” abre a impressão pelo navegador.'],
    ['Acesso cadastrado','Perfil fictício cadastrado'],
    ['Liberar acesso','Cadastrar perfil fictício'],
    ['E-mail da conta ChatGPT','E-mail fictício'],
    ['Use o mesmo e-mail da conta ChatGPT da pessoa. Nenhuma mensagem será enviada.','Use somente dados fictícios. Esse cadastro demonstra a tela; não cria contas nem valida identidade.'],
    ['Esta prévia ainda é privada','Acesso simulado'],
    ['Além do perfil acima, cada pessoa precisa ter acesso ao próprio site nas opções de compartilhamento. Cadastrar um perfil aqui não torna o site público.','Os perfis desta demonstração são escolhidos livremente. Um piloto real exige autenticação e permissões verificadas no servidor.'],
    ['“Abrir cardápio” mantém sua conta conectada. Ao entregar o tablet, saia da equipe; o vínculo com a mesa permanece neste aparelho.','O perfil é simulado nesta aba. A mesa e as solicitações ficam somente neste navegador.'],
    ['Nesta prévia privada, sair da conta pode fazer o site pedir login novamente. O uso pelos clientes sem login depende da liberação do cardápio pelo responsável. A impressão automática ainda não está conectada.','Esta demonstração não comunica aparelhos diferentes. Banco compartilhado, login real e impressão automática precisam ser integrados para um piloto no restaurante.']
  ]);
  await writeFile(file,source);
}
for(const name of ['orders.js','kitchen.js','admin.js','tables.js']){
  const file=path.join(output,name);let source=await readFile(file,'utf8');
  source=replace(source,[
    ["received:'Recebido'","received:'Aguardando avaliação'"],
    ["preparing:'Em preparo'","preparing:'Liberada para preparo'"],
    ["cancelled:'Cancelado'","cancelled:'Não atendida / cancelada'"],
    ["['preparing','Iniciar preparo']","['preparing','Autorizar e iniciar preparo']"],
    ['PEDIDO DE TESTE REGISTRADO','SOLICITAÇÃO EM AVALIAÇÃO'],
    ['Você pode acompanhar este pedido em “Meus pedidos” e no painel da cozinha.','A equipe avalia seu pedido conforme o rodízio. Não há garantia de preparo nem de prazo. Acompanhe em “Meus pedidos”.'],
    ['Este teste não solicita o preparo das pizzas.','Demonstração: nenhuma pizza será produzida.'],
    ['Confirmar ${quantityWord(total)} · teste','Solicitar ${quantityWord(total)} · teste'],
    ['Seu pedido foi salvo no ambiente de teste.','Solicitação salva somente neste navegador.'],
    ['Revise a mesa e as fatias. Este pedido é apenas um teste.','Revise as fatias. A equipe precisa avaliar antes de autorizar o preparo.'],
    ['Os pedidos confirmados no cardápio aparecerão aqui.','As solicitações deste navegador aparecerão aqui para avaliação.'],
    ['Impressão manual de teste.','Impressão manual da simulação.'],
    ['Acesso cadastrado. A pessoa pode entrar pelo LOGIN com a própria conta, desde que também tenha acesso a esta prévia privada.','Perfil fictício salvo neste navegador. Para testar as telas, escolha um perfil em Trocar perfil.'],
    ['Perfil salvo. A permissão já está valendo.','Perfil fictício atualizado. Isso não cria uma autenticação real.'],
    ['Acesso desativado. Os pedidos foram preservados.','Perfil fictício desativado. As solicitações de teste foram preservadas.'],
    ['Liberar acesso','Cadastrar perfil fictício']
  ]);
  if(name==='kitchen.js')source=source.replace('<button type="button" class="secondary-button" data-print="${o.id}">Imprimir comanda de teste</button>','${["preparing","ready","delivered"].includes(o.status)?`<button type="button" class="secondary-button" data-print="${o.id}">Imprimir comanda de teste</button>`:""}');
  await writeFile(file,source);
}
await rm(path.join(output,'login.js'),{force:true});
await writeFile(path.join(output,'robots.txt'),'User-agent: *\nDisallow: /\n');
console.log('Vercel presentation built in vercel-dist. Local simulation only; no backend, real authentication or shared orders.');
