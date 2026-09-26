# Cara de Mau · Cardápio de sabores

Cardápio visual responsivo com 120 sabores, busca por nome e ingrediente, filtros por categoria e favoritos salvos no próprio navegador. O alvo da Vercel é **somente consulta**: favoritos não são pedidos; não há seleção de fatias, login, mesas, cozinha, banco ou impressão. Os favoritos não sincronizam entre aparelhos e podem desaparecer ao limpar os dados do navegador. Ingredientes e disponibilidade devem ser confirmados com a equipe.

O protótipo antigo de pedidos permanece no repositório para estudo, sem ser enviado no build da Vercel. O fluxo de pedidos não foi aprovado para uso operacional no rodízio.

## Estado da publicação

- Repositório principal: [TheLukka/cara-de-mau-cardapio](https://github.com/TheLukka/cara-de-mau-cardapio), privado.
- Projeto conectado à Vercel: `cara-de-mau-rodizio-demo`.
- A [Issue #3](https://github.com/TheLukka/cara-de-mau-cardapio/issues/3) acompanha a mudança para cardápio visual. Enquanto seu PR não for aprovado e incorporado à `main`, a versão de produção pode continuar mostrando a demonstração anterior.
- A integração Git cria um Preview a cada atualização de branch. O merge na `main` pode atualizar a produção; não deve ser feito automaticamente.
- [Instruções para agentes](AGENTS.md) · [Fluxo de Issues e PRs](docs/FLUXO-AGENTE.md) · [Histórico da migração](docs/MIGRACAO-GITHUB.md).

## Executar e validar

Use Node.js 24 e o lockfile:

```bash
npm ci
npm run verify
npm run dev
```

Abra `http://127.0.0.1:4173`. O comando `dev` reconstrói `vercel-dist/` e serve o cardápio. Após modificar os arquivos, pare e reinicie o servidor. Não são necessárias variáveis de ambiente para esse alvo.

`npm run verify` confere sintaxe, executa testes dos protótipos preservados e verifica o build estático do cardápio. O GitHub Actions também executa esses checks nos PRs.

## Onde editar

| Caminho | Função |
| --- | --- |
| `catalog/index.html`, `catalog/styles.css`, `catalog/app.js`, `catalog/favorites.js` | Interface visual e armazenamento local dos favoritos |
| `public/menu.js` | Nomes, descrições, ingredientes e categorias dos 120 sabores |
| `public/assets/` | Logotipo, fotografia e fontes locais |
| `scripts/build-vercel.mjs` | Copia somente os arquivos do cardápio para `vercel-dist/` |
| `public/`, `demo/`, `server/`, `db/`, `drizzle/` | Protótipos anteriores de pedidos, fora do build da Vercel |
| `tests/` | Testes do catálogo e dos protótipos |

Não edite arquivos gerados em `vercel-dist/` ou `dist/`. O build da Vercel contém uma única página e assets; URLs antigas como `/login`, `/mesas` e `/cozinha` não fazem parte dele.

O movimento é restrito ao retorno visual de favoritos e estados vazios, desativado quando o aparelho prefere menos animação. A busca e os filtros são imediatos. Como o catálogo de texto é local e síncrono, não existe carregamento remoto a justificar skeleton ou barra de progresso; a foto principal carrega com prioridade e o logotipo do rodapé usa carregamento tardio.

## Conteúdo e origem

Os nomes, descrições tradicionais e ingredientes dos 120 sabores foram preservados do site fornecido por Lukka, [cara-de-mau-cardapio.vercel.app](https://cara-de-mau-cardapio.vercel.app/) (consultado em 19/09/2026). O [cardápio oficial de referência](https://sabores.carademau.com.br/) é indicado no rodapé. Ainda não houve auditoria completa entre esses registros e a disponibilidade atual; confirme com a equipe.

O logotipo veio de `carademau.com.br/images/logoCaraDeMau_bg-dark.svg`, e a fotografia da tripulação de `carademau.com.br/images/imgPlaceholder6.png`. São imagens do Cara de Mau, com direitos reservados no site de origem. As fontes Cinzel e DM Sans são servidas localmente com suas licenças em `public/assets/`.

## Protótipo anterior

`npm run build` ainda gera o Worker/D1 anterior em `dist/`; `demo/` mantém a simulação local com perfis e pedidos fictícios. Esses arquivos não entram no site publicado pelo alvo `npm run build:vercel`. Para o histórico técnico, consulte [INTEGRACAO-TI.md](INTEGRACAO-TI.md) e [VERCEL-TI.md](VERCEL-TI.md).
