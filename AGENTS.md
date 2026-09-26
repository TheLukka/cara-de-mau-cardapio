# Instruções para agentes — Cara de Mau

## Antes de editar

- Leia `README.md`, `docs/FLUXO-AGENTE.md` e `VERCEL-TI.md`.
- Confira branch, remotes e `git status`. Preserve mudanças do usuário.
- Antes de editar para uma correção, melhoria ou nova função, encontre a Issue correspondente no GitHub ou crie uma. Não duplique Issues existentes. Registre tipo, objetivo, escopo e critérios de aceitação.
- Trabalhe em uma branch `feat/<número>-…`, `fix/<número>-…` ou `chore/<número>-…` ligada à Issue, com uma tarefa por PR. Parta da `main` atualizada para tarefas futuras.
- GitHub é o destino principal desejado. Confira em `docs/MIGRACAO-GITHUB.md` se a migração já foi concluída; não anuncie conexão, push, preview ou publicação sem evidência.
- Não force pushes, não reescreva histórico e não apague a hospedagem anterior.

## Issue, PR e deploy

- Para toda tarefa concreta de correção, melhoria ou nova função, use o fluxo **Issue → branch → alteração → verificação → PR → Preview → revisão → merge autorizado**. Atualize a Issue se o escopo mudar. Tarefas independentes exigem Issues e PRs separados; não abra Issues fictícias para trabalho ainda indefinido.
- A descrição de todo PR deve mencionar sua Issue com `Closes #N` quando o PR concluir todos os critérios ou `Refs #N` quando entregar somente uma parte. Substitua `N` pelo número real e mantenha o vínculo no corpo do PR, não apenas no título ou no commit.
- No PR, explique o problema, a mudança e o resultado esperado; registre testes, limitações e a URL do Preview da Vercel gerado para o commit mais recente. Confira o check `verify` e o status da Vercel antes de pedir revisão. Se algum deles não estiver disponível, informe isso com precisão.
- Use PRs para revisar e controlar deploys: pushes na branch geram Preview; o merge na `main` pode publicar a versão de produção. Não faça merge nem promova produção sem pedido explícito de Lukka.

## O que este projeto é

A Vercel publica uma **demonstração** para avaliação do TI, não um sistema de atendimento real. O código tem dois alvos distintos:

1. `public/` + `demo/` → `npm run build:vercel` → `vercel-dist/`: perfis fictícios e solicitações locais no navegador.
2. `public/` + `server/` + `db/` + `drizzle/` → `npm run build` → `dist/`: protótipo anterior Worker/D1 com autenticação específica do Sites.

Não troque de arquitetura, banco ou autenticação durante uma mudança visual. Não edite arquivos gerados em `dist/` ou `vercel-dist/`; altere as fontes. Não altere a identidade `.openai/hosting.json` nem migrações já aplicadas.

## Regras do produto

- Rodízio não é atendimento à la carte. Uma solicitação não autoriza automaticamente o preparo.
- Preserve os avisos de demonstração, a revisão por fatias e a indicação da mesa.
- Limites iniciais de 3 sabores/6 fatias, uma solicitação ativa por mesa, pausa e aprovação manual são **propostas de teste**, não políticas aprovadas da empresa.
- Preserve idempotência, isolamento de mesas e controle de transições.
- LocalStorage e perfis simulados **não são segurança real**. Não diga que aparelhos estão sincronizados.
- Não conecte impressoras, Qeops, clientes reais ou produção sem uma tarefa e autorização específicas do TI.
- Não remova `TESTE / NÃO PRODUZIR` das comandas demonstrativas.
- Preserve os 120 sabores e a origem das imagens/fontes. Não invente ingredientes, alergênicos, preços ou regras operacionais.

## Desenvolvimento e verificação

Use Node.js 24 e o lockfile: `npm ci`. Não instale um framework novo para pequenas mudanças.

```bash
npm run verify
npm run dev
```

`verify` checa sintaxe, testes do protótipo/da simulação e o artefato da Vercel. `dev` abre somente a demonstração em `http://127.0.0.1:4173`, sem login/banco reais. Refaça o build e reinicie após editar.

Para mudanças de interface, verifique celular/tablet e percorra mesa → fatias → confirmação → cozinha. Informe exatamente quais testes foram executados e quais não puderam ser feitos. Não apresente testes de DOM como validação física de impressão.

## Segurança e publicação

- Nunca versione tokens, `.env` real, dados de clientes, exportações do banco, `Infos.txt` ou conteúdo de conversas internas.
- Use apenas dados fictícios nos testes. O exemplo `.env.example` deve continuar sem valores.
- GitHub Actions valida; a integração Git nativa da Vercel publica previews. Não duplique deploys com um segundo workflow e tokens.
- Não faça merge na `main` nem promova produção sem pedido explícito. Um merge na branch de produção pode atualizar o endereço público automaticamente.
- Não enfraqueça proteções, mude visibilidade do repositório nem crie credenciais para contornar falta de acesso.
- Entregue resumo, testes, limitações, branch/PR e URL real do preview quando disponível. Se bloqueado, diga o ponto exato e a ação necessária.
