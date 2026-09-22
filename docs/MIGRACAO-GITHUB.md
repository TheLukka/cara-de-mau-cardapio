# Migração para GitHub e previews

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
- O acesso ao projeto existente da Vercel foi confirmado pelo navegador autenticado. As configurações de build, saída e instalação foram enviadas pelo botão Save; confirme sua persistência quando a conexão Git for retomada.
- A conexão Git está pendente da autorização do aplicativo Vercel no GitHub. A tela solicita verificação da identidade, leitura dos endereços de e-mail, conhecimento dos recursos acessíveis e atuação em nome da conta. A autorização não foi concluída; depois dela ainda será necessário conferir as permissões de instalação e selecionar somente este repositório.
- Nenhum preview originado do GitHub foi confirmado. O acesso ao projeto pelo navegador não corrige o `403` observado anteriormente na integração Vercel do agente.

Atualize este documento quando cada etapa for realmente concluída; não trate a lista abaixo como comprovante de execução.

## Checklist de migração

- [x] Confirmar repositório privado e vazio no GitHub antes da importação.
- [x] Autorizar o agente somente nesse repositório e confirmar permissão de escrita.
- [x] Revisar arquivos e objetos históricos para arquivos internos, credenciais e padrões comuns de segredos, sem achados nessa verificação.
- [x] Importar a versão base e preservar o histórico original completo em Git bundle, sem force push.
- [x] Confirmar a árvore da versão base, os assets binários e o commit da `main` no GitHub.
- [x] Configurar o GitHub como remoto principal, preservando o remoto anterior como `sites-backup`.
- [x] Confirmar acesso ao projeto **existente** da Vercel.
- [ ] Autorizar a integração GitHub–Vercel somente para esse repositório.
- [ ] Conectar o repositório nas configurações Git do projeto existente.
- [ ] Confirmar as configurações de build abaixo; não apontar para o Worker/D1.
- [x] Abrir PR da organização do projeto sem merge automático.
- [x] Verificar GitHub Actions no commit inicial do PR (`064ff631`).
- [ ] Verificar GitHub Actions e uma publicação Preview no mesmo commit final do PR.
- [ ] Revisar o preview com Lukka antes de promover/atualizar a produção.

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
