# Instruções para agentes — Cara de Mau

## Antes de editar

- Leia `README.md`, `docs/FLUXO-AGENTE.md` e `VERCEL-TI.md`.
- Confira branch, remotes e `git status`. Preserve mudanças do usuário.
- Antes de editar para uma correção, melhoria ou nova função, encontre a Issue correspondente no GitHub ou crie uma. Não duplique Issues existentes. Registre tipo, objetivo, escopo e critérios de aceitação.
- Trabalhe em uma branch `feat/<número>-…`, `fix/<número>-…` ou `chore/<número>-…` ligada à Issue, com uma tarefa por PR. Parta da `main` atualizada; se depender de um PR ainda aberto, use um PR empilhado com base nele e documente a dependência.
- GitHub é o destino principal desejado. Confira em `docs/MIGRACAO-GITHUB.md` se a migração já foi concluída; não anuncie conexão, push, preview ou publicação sem evidência.
- Não force pushes, não reescreva histórico e não apague a hospedagem anterior.

## Issue, PR e deploy

- Para toda tarefa concreta de correção, melhoria ou nova função, use o fluxo **Issue → branch → alteração → verificação → PR → Preview → revisão → merge autorizado**. Atualize a Issue se o escopo mudar. Tarefas independentes exigem Issues e PRs separados; não abra Issues fictícias para trabalho ainda indefinido.
- A descrição de todo PR deve mencionar sua Issue com `Closes #N` quando o PR concluir todos os critérios ou `Refs #N` quando entregar somente uma parte. Substitua `N` pelo número real e mantenha o vínculo no corpo do PR, não apenas no título ou no commit.
- No PR, explique o problema, a mudança e o resultado esperado; registre testes, limitações e a URL do Preview da Vercel gerado para o commit mais recente. Confira o check `verify` e o status da Vercel antes de pedir revisão. Se algum deles não estiver disponível, informe isso com precisão.
- Use PRs para revisar e controlar deploys: pushes na branch geram Preview; o merge na `main` pode publicar a versão de produção. Não faça merge nem promova produção sem pedido explícito de Lukka.

## O que este projeto é

A Vercel publica um **cardápio visual de consulta**, sem pedidos ou login. O código mantém um protótipo operacional anterior separado:

1. `catalog/` + `public/menu.js` + `public/assets/` → `npm run build:vercel` → `vercel-dist/`: somente cardápio com busca e filtros.
2. `public/` + `demo/` e `server/` + `db/` + `drizzle/`: protótipos antigos de pedidos, mantidos no repositório, sem publicação na Vercel.

Não troque de arquitetura, banco ou autenticação durante uma mudança visual. Não edite arquivos gerados em `dist/` ou `vercel-dist/`; altere as fontes. Não altere a identidade `.openai/hosting.json` nem migrações já aplicadas.

## Regras do produto

- O site publicado é somente consulta. Não adicione ações de pedido, fatias, login, mesas ou cozinha sem nova Issue, validação da operação e autorização específica para mudar esse objetivo.
- Preserve os 120 sabores e a origem das imagens/fontes. Não invente ingredientes, alergênicos, preços ou regras operacionais. Mantenha o aviso para confirmar ingredientes e disponibilidade com a equipe.
- O uso aprovado é em tablets Samsung. Valide Chromium com toque em retrato e paisagem, além de celular/desktop. Em 03/10/2026, Lukka dispensou investigação obrigatória de iPhone: WebKit continua disponível para testes manuais, sem bloquear a publicação. Emulação não prova fluidez num tablet físico.
- O rodízio não é atendimento à la carte. Não dê a entender que a página aceita pedidos ou garante que um sabor será servido.
- Se a tarefa tratar dos protótipos antigos, preserve idempotência, isolamento de mesas e controle de transições. LocalStorage e perfis simulados **não são segurança real**.
- Não conecte impressoras, Qeops, clientes reais ou produção sem uma tarefa e autorização específicas do TI.
- Não remova `TESTE / NÃO PRODUZIR` das comandas dos protótipos antigos.

## Desenvolvimento e verificação

Use Node.js 24 e o lockfile: `npm ci`. Não instale um framework novo para pequenas mudanças.

```bash
npm run verify
npm run dev
```

`verify` checa sintaxe, testes dos protótipos preservados e o artefato do cardápio. `dev` abre somente o cardápio em `http://127.0.0.1:4173`, sem login ou banco. Refaça o build e reinicie após editar.

Para mudanças de interface, verifique celular/tablet, busca, categorias e ausência de ações de pedido. Informe exatamente quais testes foram executados e quais não puderam ser feitos.

## Segurança e publicação

- Nunca versione tokens, `.env` real, dados de clientes, exportações do banco, `Infos.txt` ou conteúdo de conversas internas.
- Use apenas dados fictícios nos testes. O exemplo `.env.example` deve continuar sem valores.
- GitHub Actions valida; a integração Git nativa da Vercel publica previews. Não duplique deploys com um segundo workflow e tokens.
- Não faça merge na `main` nem promova produção sem pedido explícito. Um merge na branch de produção pode atualizar o endereço público automaticamente.
- Não enfraqueça proteções, mude visibilidade do repositório nem crie credenciais para contornar falta de acesso.
- Entregue resumo, testes, limitações, branch/PR e URL real do preview quando disponível. Se bloqueado, diga o ponto exato e a ação necessária.
