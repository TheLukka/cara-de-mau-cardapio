# Pedidos de fatias — piloto Cara de Mau

> Documento histórico do protótipo de pedidos. O alvo atual da Vercel publica apenas o cardápio visual de consulta. As rotas de pedidos e cozinha descritas abaixo não estão disponíveis no site publicado.

Esta versão é um ambiente privado de teste. Os pedidos são gravados no servidor, mas não entram na produção e não acionam impressão automática. Não é uma implantação operacional no restaurante.

## Teste do fluxo

1. Abra **LOGIN → Administrador** com a conta ChatGPT do proprietário. Em `/admin`, cadastre o nome, o e-mail da conta ChatGPT e o perfil de cada pessoa. Esta prévia continua privada; o acesso ao próprio site também precisa ser compartilhado com a pessoa antes do teste.
2. Em cada tablet, entre em **LOGIN → Configurar mesas** com um perfil de mesas ou administrador. Informe o número e use **Vincular mesa**. O vínculo é deste aparelho e dura até 12 horas.
3. Abra o cardápio e adicione fatias. Favoritos continuam separados. **Abrir cardápio** mantém a conta conectada; **Sair da equipe** encerra o login ChatGPT, preservando a mesa. A restrição privada atual pode pedir login de novo; o acesso sem login para clientes depende de uma liberação posterior do site.
4. Abra **Meu pedido**, confira a mesa, as quantidades e a observação opcional e confirme.
5. No computador da cozinha, entre em **LOGIN → Pizzaiolos**. A fila é compartilhada entre os perfis autorizados e reúne os pedidos das várias mesas. Ela atualiza a cada 8 segundos quando está visível.
6. Avance o pedido por Recebido → Em preparo → Pronto para entrega → Entregue. O cancelamento é permitido antes da entrega e permanece no histórico.
7. **Imprimir comanda de teste** abre a caixa de impressão do navegador, com layout de 80 mm. Selecione a impressora correta; a comanda traz **TESTE / NÃO PRODUZIR**. Abrir a caixa de impressão não marca o pedido como fisicamente impresso.
8. Em `/mesas`, **Iniciar novo atendimento** exige confirmar a limpeza do carrinho e dos favoritos. O histórico anterior sai do tablet, mas continua na cozinha. A primeira configuração preserva um carrinho já montado.

## O que já está implementado

- 120 sabores originais, filtros e favoritos.
- Carrinho por fatias, revisão, confirmação, número de pedido, mesa e horário.
- Mesa validada no servidor por atendimento, em cookie HttpOnly, e não pelo número enviado no pedido.
- Pedidos duráveis em D1; rascunhos temporários no navegador.
- Identificador único por envio; repetição e recuperação de conexão consultam/gravam o mesmo pedido.
- Validação no servidor, isolamento do histórico por atendimento, verificação de origem e controle de transições da cozinha.
- Login por conta ChatGPT e três perfis: administrador (equipe, mesas e cozinha), pizzaiolos (cozinha) e mesas (configuração dos tablets). Nenhum perfil é concedido apenas pela escolha da opção na tela.
- Acesso da equipe verificado em cada requisição, com desativação e alteração de perfil pelo administrador. A fila autorizada reúne todos os pedidos do site.
- Painel de teste e comanda manual. Nenhuma informação indica que a impressora física recebeu um pedido automaticamente.

## Antes do piloto no restaurante

- TI libera o acesso ao endereço nos tablets hoje bloqueados.
- Definir a liberação do cardápio para clientes, preservando as áreas de equipe protegidas. O site continua privado; cadastrar um perfil da equipe não altera as regras de compartilhamento do Sites. O login atual usa contas ChatGPT para apresentação e testes internos; credenciais próprias do restaurante exigem uma adaptação futura, especialmente em outra hospedagem.
- Confirmar impressora dedicada, driver, rede e computador ligado durante o atendimento. A Epson fotografada é TM-T20X/M352A; o IP da etiqueta não é prova de conectividade atual.
- Integrar a fila a um agente local ou serviço como PrintNode. Chaves e credenciais ficam exclusivamente no servidor. Tratar impressão falha, confirmação, reimpressão identificada e reconciliação para evitar comandas duplicadas. Não há essa integração nesta versão.
- Definir quem entrega, disponibilidade de sabores, eventuais limites operacionais e política de espera. Os limites atuais (99 fatias por sabor e 999 por pedido) são validação técnica do protótipo, não uma regra comercial aprovada.
- Fazer teste com duas mesas e acompanhar pedido, impressão, preparo e entrega; incluir falta de papel e queda de rede antes de ampliar.

## Hospedagem e código

A versão atual usa um Cloudflare Worker e banco D1 do Sites. Os arquivos de interface estão em `public/`; `server/worker.mjs` contém as rotas e `db/schema.ts` contém o esquema. O build inclui os arquivos públicos no Worker e em `dist/client/`, e o manifesto em `dist/.openai/`.

Para usar Vercel operacionalmente será necessário adaptar as rotas HTTP e a persistência a um backend compatível, mantendo o contrato de sessão, validação e idempotência. Publicar apenas a pasta estática não implementa pedidos reais. O `vercel.json` atual aponta explicitamente para uma demonstração local separada (`vercel-dist/`), descrita em `VERCEL-TI.md`; ela não usa o login ChatGPT nem o banco D1.

Nenhum dado foi enviado à Qeops ou à impressora. A publicação mantém o acesso privado já existente.
