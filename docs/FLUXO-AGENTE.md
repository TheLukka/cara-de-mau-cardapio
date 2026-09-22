# Trabalhar com o agente

## Como vamos trabalhar

O GitHub é a fonte principal do código. A integração Git da Vercel já gera previews da **demonstração**; consulte `MIGRACAO-GITHUB.md` para saber o que foi validado. Um merge aprovado na `main` pode atualizar a versão pública. Não é necessário refazer o cardápio nem contratar outro serviço para organizar o código.

| Etapa | Resultado esperado |
| --- | --- |
| Você descreve uma tarefa | Objetivo e critério de aceitação claros |
| Agente cria uma branch | Alterações isoladas da `main` |
| Agente implementa e testa | `npm run verify` aprovado e limitações registradas |
| Agente envia a branch e abre um PR | Código disponível para revisão no GitHub |
| Vercel cria o preview | Link para testar antes de mudar o endereço principal |
| Você aprova o merge | Atualização da branch de produção e novo deploy |

O primeiro preview automático foi validado a partir de uma atualização de `chore/github-agent-workflow`. A Vercel acompanha a `main` para produção e as outras branches para Preview. Em cada PR, confirme os checks do commit mais recente e abra o endereço indicado pela Vercel antes de aprovar o merge.

## Exemplo de tarefa

> Leia o AGENTS.md. Em uma nova branch, melhore a tela de seleção de fatias no tablet. Preserve as regras e os avisos de demonstração. Execute npm run verify, confira a interface e abra um PR com o preview. Não faça merge nem atualize a produção sem minha aprovação.

Não é necessário pedir uma linguagem ou um framework para cada tarefa. Descreva o comportamento desejado, envie uma captura se ajudar e informe o que não deve mudar. O agente deve usar o repositório atual, não reconstruí-lo a partir do histórico da conversa.

## Executar no computador ou ambiente do agente

Use Node.js 24. Na raiz do repositório:

```bash
npm ci
npm run verify
npm run dev
```

Abra `http://127.0.0.1:4173`. Esse comando serve a demonstração com as mesmas rotas sem `.html`. Após editar arquivos, pare o servidor e execute `npm run dev` novamente para refazer o build.

`npm test` reconstrói o Worker antes dos testes de banco. Os testes usam SQLite em memória, não o banco do restaurante. `npm run test:build` reconstrói e verifica a saída estática da Vercel e o servidor local.

## O que configurar no ambiente do agente

- Repositório correto do GitHub, na branch principal atualizada.
- Node.js 24 e comando de instalação `npm ci`.
- Comando de verificação `npm run verify`.
- Acesso somente ao repositório necessário; não entregar senha ou token no chat.
- Nenhum segredo de produção é necessário para a demonstração.

GitHub conectado à conversa, acesso do agente ao repositório e Vercel conectada ao GitHub são permissões diferentes. Uma conexão não substitui automaticamente as outras.

## Revisão e segurança

- GitHub Actions faz a verificação; a integração nativa da Vercel faz os deploys. Não são necessários `VERCEL_TOKEN` ou uma segunda rotina de deploy para esse fluxo.
- Não use merge automático. Revise o diff, os testes e o preview antes de aceitar.
- Recomenda-se exigir PR e os checks `verify`/Vercel na `main`, quando o plano/permissões permitirem. O template e o AGENTS.md orientam o fluxo, mas **não são proteção técnica da branch**.
- Um preview pode exigir autenticação Vercel. Não desative proteção sem avaliar o acesso; use o mecanismo de compartilhamento aprovado.
- Não edite diretamente o upload antigo da Vercel depois da migração: atualize o código no GitHub.

## Ainda não é um sistema operacional

Organizar código e previews não cria banco compartilhado, autenticação real ou impressão automática. O piloto continua dependendo de aprovação do salão/cozinha, definição de capacidade e integração feita com o TI. Os limites da simulação não provam que a equipe conseguirá atender a demanda.

Referência: https://vercel.com/docs/git/vercel-for-github
