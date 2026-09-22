# Cara de Mau · Cardápio pirata

Cardápio responsivo com 120 sabores, favoritos, solicitações por fatias e painel da cozinha. A versão pública na Vercel é uma **demonstração local no navegador**, com perfis fictícios: não sincroniza tablets, não tem login real e não imprime automaticamente. O protótipo anterior Worker/D1 permanece no código, separado desse alvo.

## Começar pelo projeto certo

- [Demonstração publicada](https://cara-de-mau-rodizio-demo.vercel.app/)
- [Apresentação para o TI](https://cara-de-mau-rodizio-demo.vercel.app/avaliacao)
- [Instruções para agentes](AGENTS.md)
- [Fluxo de trabalho por branch, testes e PR](docs/FLUXO-AGENTE.md)
- [Estado e checklist da migração para GitHub](docs/MIGRACAO-GITHUB.md)

O repositório principal é [TheLukka/cara-de-mau-cardapio](https://github.com/TheLukka/cara-de-mau-cardapio), privado. A integração Git da Vercel está conectada e o primeiro preview automático foi validado. O [PR #1](https://github.com/TheLukka/cara-de-mau-cardapio/pull/1) reúne a organização do projeto, os checks e o link para revisão. A produção ainda usa o upload inicial até que um merge seja aprovado. O estado confirmado está em `docs/MIGRACAO-GITHUB.md`.

### Executar e validar

Use **Node.js 24** (arquivo `.nvmrc`):

```bash
npm ci
npm run verify
npm run dev
```

A demonstração abre em `http://127.0.0.1:4173`. Pare e reinicie `npm run dev` após editar para refazer os arquivos gerados. Nenhuma variável de ambiente é necessária para esse modo.

`npm run verify` verifica a sintaxe, executa os testes da simulação e do Worker com SQLite em memória, constrói o alvo Vercel e testa rotas/arquivos da demonstração. GitHub Actions já executa essa verificação nos PRs para a `main` e nos pushes para a `main`.

### Mapa do código

| Pasta/arquivo | Função |
| --- | --- |
| `public/` | Interface compartilhada, cardápio, imagens e fontes |
| `demo/` | Perfis fictícios, motor local e apresentação ao TI |
| `scripts/build-vercel.mjs` | Gera a demonstração estática em `vercel-dist/` |
| `server/`, `db/`, `drizzle/` | Protótipo anterior com Worker/D1; não é executado na Vercel |
| `scripts/build.mjs` | Gera o Worker anterior em `dist/` |
| `tests/` | Testes locais, sem pedidos reais |
| `.github/` | Verificação automática e modelos de tarefas/PRs |
| `docs/` | Fluxo do agente e migração |

Edite as fontes, nunca `dist/` ou `vercel-dist/`. Não envie `Infos.txt`, dados de clientes ou credenciais ao repositório.

## Protótipo anterior: publicação e desenvolvimento em Sites

A interface editável está em `public/`. As rotas de pedidos ficam em `server/worker.mjs`; o esquema está em `db/schema.ts`, com migrações Drizzle versionadas. `npm run build` produz um Worker compatível com Cloudflare e o contrato de publicação do Sites. `npm test` verifica os fluxos de pedidos contra SQLite real.

As fontes e imagens originais são preservadas. Os favoritos e o carrinho ainda não confirmado ficam neste navegador; pedidos confirmados são gravados no banco. A impressão disponível abre a caixa do navegador e é identificada como teste.

Veja `INTEGRACAO-TI.md` para testar mesa, pedido, cozinha e impressão e para as pendências de implantação. A migração para Vercel exige adaptar o backend; não é mais uma publicação apenas estática.

### Demonstração na Vercel

O novo `vercel.json` publica exclusivamente uma apresentação local em `vercel-dist/`, gerada por `npm run build:vercel`. Veja `VERCEL-TI.md`. Ela usa perfis e solicitações simulados no navegador, com limites por mesa, pausa e autorização manual de preparo. Esses controles são propostas para avaliação e não alteram o alvo Worker/D1 existente. A publicação desta demonstração não equivale à migração do backend ou à implantação no restaurante.

## Conteúdo

Os nomes, descrições tradicionais e ingredientes dos 120 sabores foram preservados do site fornecido por Lukka: https://cara-de-mau-cardapio.vercel.app/ (consultado em 19/09/2026). O arquivo editável é `public/menu.js`.

Correções nos filtros: cordeiro ganhou categoria própria; a pizza Caverna da caveira aparece tanto em aves quanto em suína por conter bacon. A classificação dos embutidos segue a lista de ingredientes fornecida, sem inferência sobre alergênicos.

Cardápio oficial de referência: https://sabores.carademau.com.br/ . Não foi feita uma auditoria do cardápio oficial; a reconstrução preserva o conteúdo do site fornecido.

## Imagens e fontes

- Logotipo: https://carademau.com.br/images/logoCaraDeMau_bg-dark.svg
- Fotografia da tripulação: https://carademau.com.br/images/imgPlaceholder6.png
- Página de origem: https://carademau.com.br/ ; fotografia também referenciada em https://carademau.com.br/css/cara-de-mau.css
- As imagens são do Cara de Mau. O site de origem declara todos os direitos reservados; não foi encontrada licença separada.
- Tipografia Cinzel e DM Sans distribuída pelo Google Fonts, servida localmente.

## Verificação

Foram verificadas a integridade dos 120 registros, referências locais e sintaxe JavaScript. Os fluxos de busca, seleção, armazenamento, filtros e estados vazios foram exercitados em um DOM simulado. A inspeção visual em navegador e a integração WebMCP nativa não estavam disponíveis no fluxo de publicação estática deste ambiente.

## Ajustes para celular

Cabeçalho e apresentação compactos; categorias em uma faixa; filtro por tipo de carne aparece ao selecionar Carnes; ações com área de toque de pelo menos 44 px; seleção em painel inferior com rolagem própria; margens compatíveis com a área segura do aparelho; barra inferior para a lista; filtros deixam de ser fixos em telas baixas. Busca e seleção continuam usando os mesmos registros e a mesma chave de armazenamento.

## Pedidos por fatias

Foram verificados o fechamento completo, identificação da mesa, preservação do carrinho na primeira configuração, envio duplicado, falha de conexão depois de salvar, repetição segura, histórico, escape de observações, painel da cozinha, impressão manual de teste e novo atendimento. A API foi testada contra SQLite real, incluindo autorização, origem, isolamento de sessões e concorrência de atualizações. A interface foi exercitada em DOM simulado; não houve inspeção visual em navegador nem impressão física.

## Login e permissões

- `/login`: entradas para administrador, pizzaiolos e configuração de mesas; usa o login ChatGPT do Sites.
- `/admin`: cadastro por e-mail da conta ChatGPT, mudança de perfil, desativação e reativação. Não envia convites por e-mail.
- `/mesas`: vincula este aparelho à mesa e inicia novos atendimentos. Somente administrador e perfil de mesas.
- `/cozinha`: fila compartilhada do restaurante, disponível somente para administrador e pizzaiolos.

Configure `CDM_OWNER_EMAIL` no ambiente do Sites. Somente a identidade verificada dessa conta pode ativar o administrador principal, que passa a ficar vinculado ao ID estável da conta neste site. Não se concede acesso ao primeiro visitante. O e-mail é usado para autorizar o primeiro vínculo; depois disso a permissão segue o ID da conta. Os cabeçalhos `oai-authenticated-user-*` são fornecidos pelo dispatcher e nunca são enviados pelo JavaScript do cliente.

Os perfis são persistidos no D1 e conferidos em cada chamada protegida. Desativar um acesso bloqueia as próximas chamadas; mudanças simultâneas de permissão têm controle de versão. O administrador principal e o próprio acesso do administrador não podem ser removidos pelo formulário.

A sessão da mesa usa um cookie seguro HttpOnly separado da identidade da equipe e expira no servidor em 12 horas. Clientes com uma mesa já vinculada podem enviar e consultar somente os pedidos daquele atendimento, sem autenticação de equipe na aplicação. A restrição privada do Sites ainda exige uma conta autorizada para abrir o endereço; isso precisa ser resolvido antes do uso por clientes. Sair da equipe usa a rota de logout do Sites e mantém a mesa, mas pode voltar à barreira de acesso da prévia privada.

Verificação adicional: nove testes de API com SQLite real cobrem permissões, revogação, isolamento de mesas, expiração, envio duplicado, fila compartilhada e transições. O fluxo de login, cadastro, configuração do tablet e pedido sem identidade de equipe foi exercitado em DOM simulado. O login externo e o logout do Sites não foram automatizados nesse teste.
