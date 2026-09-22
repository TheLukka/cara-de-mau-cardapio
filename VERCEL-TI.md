# Cara de Mau — demonstração para avaliação do TI

## Objetivo e limite da entrega

Avaliar uma interface que organize solicitações de repetição de sabores sem transformar o rodízio em uma fila livre de pedidos à la carte. A aplicação publicada na Vercel por este alvo é uma **demonstração estática com dados locais no navegador**. Ela não é uma migração operacional do sistema com Worker/D1.

Os perfis são simulados, os pedidos não são transmitidos entre aparelhos e não existe impressão automática. A faixa permanente informa essas limitações. Use somente dados fictícios no cadastro demonstrativo.

O alvo anterior do Sites continua separado: `npm run build` gera o Worker com D1 e login ChatGPT. O novo alvo `npm run build:vercel` reaproveita a interface e gera somente a demonstração em `vercel-dist/`. Nunca remova a faixa de demonstração para usá-la no atendimento.

## Publicar na Vercel

O projeto demonstrativo já foi publicado por upload em https://cara-de-mau-rodizio-demo.vercel.app/ . Para a migração Git, **reutilize `cara-de-mau-rodizio-demo` no espaço `edulukauu-5012`**, sem substituir o cardápio original ou criar outro endereço desnecessariamente. O estado da conexão está em `docs/MIGRACAO-GITHUB.md`.

O `vercel.json` da raiz já define framework sem preset, comando `npm run build:vercel`, saída `vercel-dist` e URLs sem extensão HTML. Não exige variáveis de ambiente nem banco para esta simulação.

No computador autenticado na conta Vercel, a partir da raiz do projeto:

```bash
npm ci
npm run build:vercel
npx vercel
```

Vincule ao projeto demonstrativo existente `cara-de-mau-rodizio-demo`, preservando o site original. O comando retorna o endereço da prévia. Para publicar no endereço de produção desse projeto demonstrativo, somente depois de revisar e receber autorização:

```bash
npx vercel --prod
```

Também é possível importar este código por um repositório Git conectado à Vercel, usando a raiz do projeto. A publicação depende de autenticação na conta Vercel. Não cole tokens em arquivos do projeto nem no código do navegador.

No novo fluxo, prefira a integração Git nativa para os deploys e GitHub Actions somente para os testes. Branches de trabalho geram previews; a `main` é a branch de produção. Não faça merge automaticamente. `vercel.json` não conecta as contas sozinho.

Referências oficiais: [configuração do projeto](https://vercel.com/docs/project-configuration) e [publicação pela CLI](https://vercel.com/docs/cli/deploy).

## Roteiro de apresentação

1. Abra `/avaliacao` para ver o problema, o piloto sugerido e as limitações.
2. Em `/login`, escolha o perfil de configuração e vincule a mesa 82.
3. No cardápio, solicite alguns sabores, com no máximo 3 sabores e 6 fatias nos valores iniciais.
4. Tente enviar outra solicitação para a mesma mesa enquanto a primeira está em andamento: ela será bloqueada na simulação.
5. Escolha o perfil da cozinha no mesmo navegador. A solicitação aparece como **Aguardando avaliação**. Não começa a ser preparada automaticamente.
6. Pause novas solicitações e teste o bloqueio no cardápio. Depois, reabra.
7. Autorize e inicie o preparo. Só então aparece a impressão manual de teste.
8. Conclua a solicitação ou cancele-a. A mesa poderá solicitar novamente.
9. No perfil de administrador, ajuste os limites demonstrativos.

Os valores iniciais são hipóteses para avaliação, não regras aprovadas nem estimativas de capacidade. Alterar ou apagar dados do navegador contorna qualquer controle desta simulação; a segurança real pertence ao backend de um futuro piloto.

## Recomendação para validação operacional

Começar com o próprio pirata registrando as solicitações em poucas mesas. Isso preserva a coleta e a seleção que já existem, enquanto se avalia a troca do papel pela fila digital. A autorização do salão e da cozinha ainda é necessária.

Comparar com o processo atual: solicitações por mesa, tempo do pirata na coleta, espera do cliente, volume não atendido, desperdício e impacto na circulação normal das pizzas. A solução só faz sentido se melhorar o processo sem prejudicar o rodízio. Limites de quantidade não garantem capacidade suficiente no forno.

## Antes de qualquer uso real

- Adaptar as rotas do Worker a Vercel Functions ou a outro backend escolhido pelo TI.
- Escolher banco remoto durável e compartilhado; não usar memória de função ou armazenamento do navegador como fila real.
- Substituir o login específico do Sites por autenticação compatível com a infraestrutura escolhida, mantendo autorização no servidor.
- Vincular e revogar tablets com identidade de mesa controlada pela equipe.
- Aplicar limites, pausa, autorização e prevenção de duplicidade de maneira atômica no servidor.
- Definir horários, sabores disponíveis, regras de entrega, recusas e eventuais intervalos com a cozinha.
- Integrar a impressão com o computador local, com confirmação, falhas, reimpressão identificada e recuperação de conexão.
- Validar compatibilidade com Qeops e com os bloqueios atuais dos tablets.

## Validação realizada

Os três testes em `tests/demo.test.mjs` cobrem limite de sabores/fatias, bloqueio por mesa, pausa, confirmação repetida, autorização manual, transições e separação dos perfis simulados. Um teste de integração em DOM simulado percorreu as telas e confirmou a preservação dos 120 sabores e a impressão somente após autorizar. Após a publicação, o cardápio também foi inspecionado no navegador e uma solicitação da mesa 82 foi conferida na fila de avaliação. Não houve teste físico com impressora nem validação de carga.

A organização para GitHub adiciona `tests/build/vercel.test.mjs`, com testes do artefato, referências locais, rotas sem extensão e isolamento do servidor de demonstração. Execute `npm run verify` antes de abrir um PR. Isso não substitui a verificação visual das mudanças futuras.
