# Migração para GitHub e previews

## Estado atual confirmado em 30/09/2026

- Lukka revisou a versão visual e autorizou sua publicação. Os PRs #16 → #14 → #12 → #11 → #10 → #9 → #4 → #1 foram incorporados, preservando a cadeia de dependências antes do merge final na `main`.
- Produção Git publicada em 29/09/2026, às 20:00 UTC (17:00 Brasília), no commit `9969372fcd71aad8be2b30c86761579a78356082`; deployment `dpl_HmcANdMBeQXQnUQNxmE49Jo2B6x1`, READY.
- Endereço público conferido: https://cara-de-mau-rodizio-demo.vercel.app/ . Loading, acesso aos sabores e tema escuro padrão foram verificados; o build mantém 120 sabores e não publica rotas do protótipo.
- A árvore publicada coincide com a versão aprovada (`fcd004db`): comparação GitHub sem arquivos diferentes. Nesse commit aprovado, os jobs `verify` e `browser` passaram, com 48/48 testes Playwright. Isso não garante desempenho num tablet físico.
- Domínio personalizado ainda não configurado. Observabilidade externa (Issue #8) e avaliação física de desempenho (Issue #13) permanecem pendentes.
- A cópia local conserva a ancestralidade Sites original. Nesta revisão de segurança, o transporte Git local não obteve autenticação; a branch do GitHub partiu da `main` real pelo conector autorizado, com conteúdo local conferido. Não enviar a ancestralidade local sobre a `main`, não extrair tokens nem usar force push.

As seções datadas abaixo são um registro histórico, não o estado atual dos PRs e da produção.

## Mudança de escopo em 26/09/2026

Lukka escolheu manter um cardápio visual de consulta enquanto a proposta de pedidos não é validada pelo salão e pelo TI. A [Issue #3](https://github.com/TheLukka/cara-de-mau-cardapio/issues/3) e o [PR #4](https://github.com/TheLukka/cara-de-mau-cardapio/pull/4) tratam dessa mudança. O PR #4 foi empilhado sobre o PR #1, que ainda fornece a configuração Git/CI e não foi incorporado à `main`. Revise primeiro o PR #1; depois retargete o #4 para `main` antes de aprovar sua incorporação. A produção segue no upload anterior até um merge autorizado. Para o Preview atual, confira o commit mais recente no PR #4.

## Estado confirmado em 22/09/2026

- Repositório principal **privado**: https://github.com/TheLukka/cara-de-mau-cardapio .
- O titular autorizou explicitamente o ChatGPT Codex Connector. A instalação está limitada a este repositório; a integração confirmou acesso de leitura e escrita.
- A base foi importada na `main` no commit `7c5713636aa923b4f87bfd0e572cc9b3f5093760`. Os 56 arquivos, incluindo imagens e fontes, produziram a mesma árvore Git da base original: `4f06a271dfa84a0797564f383677b61fdfdd6ab1`.
- A importação foi um **snapshot de arquivos**, sem copiar a ancestralidade dos commits para a nova `main`. Os sete commits anteriores estão preservados integralmente no Git bundle da branch [`archive/sites-history`](https://github.com/TheLukka/cara-de-mau-cardapio/tree/archive/sites-history/history).
- O bundle foi validado com `git bundle verify` e teve sua integridade confirmada no envio. O histórico original não foi reescrito.
- O remoto local `origin` aponta para o GitHub; o remoto anterior foi preservado como `sites-backup`. A cópia local anterior conserva sua ancestralidade original: novas tarefas devem partir de um checkout da `main` do GitHub.
- Base da demonstração publicada antes da migração: commit original `41e04c58e7e414fc12856e056272ee9604480bee`.
- Projeto Vercel existente: `cara-de-mau-rodizio-demo`, no espaço `edulukauu-5012`.
- Endereço público: https://cara-de-mau-rodizio-demo.vercel.app/
- Publicação inicial realizada por upload de arquivos, **não por GitHub**.
- O [PR #1](https://github.com/TheLukka/cara-de-mau-cardapio/pull/1) está aberto na branch `chore/github-agent-workflow`, sem merge. O workflow `Verify` passou no commit `064ff631b10f5057465ab7036668325ed5f48658` (execução `35676844525`): 19 arquivos JavaScript verificados, 15 testes aprovados e os dois builds concluídos.
- O aplicativo Vercel foi autorizado e instalado com seleção exclusiva de `TheLukka/cara-de-mau-cardapio`. A tela Git do projeto existente confirma o repositório conectado.
- A persistência do build foi conferida: framework Other, raiz do repositório, Node.js 24.x, instalação `npm ci`, build `npm run build:vercel` e saída `vercel-dist`.
- Os ambientes confirmam `main` como branch de produção e as demais branches como Preview. A produção existente continua sendo o upload anterior; o PR permanece sem merge.
- A primeira publicação automática pelo GitHub foi concluída em Preview no commit `44beeac8de691e537334eb288cb08744196700e3`: deployment `FjF2HVGoC2A4iWVkH7LiTWPz39jt`, status **Ready**, build de 5 segundos. O GitHub Actions também passou nesse mesmo commit (execução `35751010690`, job `106824826044`).
- [Primeiro preview verificado](https://cara-de-mau-rodizio-demo-8ifuuv9th-edulukauu-5012.vercel.app/): cardápio com 120 sabores, perfis simulados e fluxo mesa 82 → uma fatia de Ancorada → confirmação → cozinha em **Aguardando avaliação**, no mesmo navegador. Não houve impressão física nem teste entre aparelhos.
- Novos commits geram novos previews. Para revisar a versão atual, use os checks e o link do commit mais recente no PR; o endereço acima registra o primeiro teste concluído.

Atualize este documento quando cada etapa for realmente concluída; não trate a lista abaixo como comprovante de execução.

## Checklist de migração

- [x] Confirmar repositório privado e vazio no GitHub antes da importação.
- [x] Autorizar o agente somente nesse repositório e confirmar permissão de escrita.
- [x] Revisar arquivos e objetos históricos para arquivos internos, credenciais e padrões comuns de segredos, sem achados nessa verificação.
- [x] Importar a versão base e preservar o histórico original completo em Git bundle, sem force push.
- [x] Confirmar a árvore da versão base, os assets binários e o commit da `main` no GitHub.
- [x] Configurar o GitHub como remoto principal, preservando o remoto anterior como `sites-backup`.
- [x] Confirmar acesso ao projeto **existente** da Vercel.
- [x] Autorizar a integração GitHub–Vercel somente para esse repositório.
- [x] Conectar o repositório nas configurações Git do projeto existente.
- [x] Confirmar as configurações de build abaixo; não apontar para o Worker/D1.
- [x] Abrir PR da organização do projeto sem merge automático.
- [x] Verificar GitHub Actions no commit inicial do PR (`064ff631`).
- [x] Verificar GitHub Actions e uma publicação Preview no mesmo commit (`44beeac8`).
- [x] Revisar o preview com Lukka e publicar a versão visual após autorização (29/09/2026).

## Build da Vercel

| Campo | Valor |
| --- | --- |
| Projeto | `cara-de-mau-rodizio-demo` (reutilizar) |
| Framework preset | Other / sem framework |
| Root directory | Raiz do repositório |
| Node.js | 24.x |
| Install command | `npm ci` |
| Build command | `npm run build:vercel` |
| Output directory | `vercel-dist` |
| Production branch | `main` |
| Variáveis de ambiente | Nenhuma para a demonstração |

O `vercel.json` versiona build, pasta de saída, cabeçalhos e URLs. Não copie o `vercel.json` simplificado usado no upload estático anterior para a raiz do código-fonte. Não configure `npm run build` como build Vercel: ele gera o protótipo Worker/D1.

## Preservação do histórico

O conector disponível permitiu criar blobs, árvores e commits, mas não realizar um `git push` do repositório original. Por isso, a `main` recebeu um snapshot idêntico à base publicada e a organização entra em uma branch separada para revisão.

O arquivo `history/sites-history.bundle`, disponível somente na branch `archive/sites-history`, guarda a `main` original e `chore/github-agent-workflow` até `08a4ca6947a4c69996edb05b9d44c0816c809afd`. O `history/README.md` dessa branch contém as instruções de recuperação e o SHA-256. Recupere em outra pasta; nunca force esse histórico sobre a nova `main`.

O e-mail/identidade de autoria dos commits precisa ser aceito pela Vercel. Se houver bloqueio por autor ou escopo, resolva a associação legítima da conta; não reescreva o histórico nem falsifique autoria para contornar o bloqueio.

## Limite de automação

Logins, seleção do repositório nas permissões de aplicativos e aprovações de segurança podem precisar de ação do titular. Não coletar senhas/tokens no chat. Não tornar o repositório público, conceder acesso a todos os repositórios ou contratar plano pago para resolver um bloqueio sem autorização específica.
