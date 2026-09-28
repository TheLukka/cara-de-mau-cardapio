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

`npm run verify` inclui Biome nos fontes do cardápio, Knip para código/dependências não usados, testes unitários e de integração e um contrato que impede rotas de pedido no build estático. `npm run test:e2e` executa Playwright em desktop, celular Chromium e iPhone WebKit; no CI ele instala os dois motores e roda em outro job. O servidor local aplica os mesmos cabeçalhos de segurança do `vercel.json`, para detectar incompatibilidades antes de publicar. `npm run test:coverage` gera relatório LCOV dos testes de favoritos. O envio opcional ao Codecov só é ativado se o responsável configurar `CODECOV_TOKEN` para este repositório privado; não há envio atualmente confirmado. `commitlint` verifica as mensagens dos commits novos em PRs.

O pacote público `arch-contract` atende projetos TypeScript, mas o cardápio usa JavaScript; aqui o contrato é um teste do artefato publicado. `npm run test:mutation` roda Stryker nos favoritos sob demanda (mais demorado que o check de cada PR). [Observabilidade](docs/OBSERVABILIDADE.md): nenhuma das quatro plataformas foi instalada sem definição de provedor, privacidade e autorização do TI (Issue #8).

## Onde editar

| Caminho | Função |
| --- | --- |
| `catalog/index.html`, `catalog/styles.css`, `catalog/motion.js`, `catalog/launch.js`, `catalog/app.js`, `catalog/favorites.js` | Interface, animação de abertura/rolagem e favoritos locais |
| `public/menu.js` | Nomes, descrições, ingredientes e categorias dos 120 sabores |
| `public/assets/` | Logotipo, fotografia e fontes locais |
| `scripts/build-vercel.mjs` | Copia somente os arquivos do cardápio para `vercel-dist/` |
| `public/`, `demo/`, `server/`, `db/`, `drizzle/` | Protótipos anteriores de pedidos, fora do build da Vercel |
| `tests/` | Testes do catálogo e dos protótipos |

Não edite arquivos gerados em `vercel-dist/` ou `dist/`. O build da Vercel contém uma única página e assets; URLs antigas como `/login`, `/mesas` e `/cozinha` não fazem parte dele.

A pedido de Lukka, a abertura anterior foi restaurada com logo, órbita, brilho dourado, texto e indicador animado. O tempo mínimo normal passou de 2,3 para 3,3 segundos (+1 segundo), com saída de 720 ms. Seu controle (`launch.js`) é um arquivo local carregado antes dos scripts diferidos, compatível com a CSP `script-src 'self'` da Vercel. O tempo começa com a logo pronta para renderizar; a espera por recursos tem limite de 3,6 segundos. Pular/Escape, redução de movimento (logo estática breve) e links diretos foram preservados. A investigação adicional de fluidez da rolagem foi pausada a pedido; emulação não garante o desempenho no aparelho físico.

A capa e os sabores compartilham uma célula de grid, com posicionamento sticky nativo. Durante a transição, a janela sticky do catálogo é recortada na altura da tela; ao concluir, ela volta ao fluxo normal. Um ResizeObserver reserva a altura completa quando o conteúdo muda, sem medir a lista durante o gesto. Assim, o navegador não precisa compor uma camada sticky com todos os cards, e o documento mantém espaço para chegar ao último sabor. Não há compensação de rolagem por transform. O fundo decorativo também tem tamanho limitado. A capa diminui 16% e apaga enquanto os sabores surgem; subir reverte. **Somente uma camada, do tamanho da tela, diminui e desaparece:** a capa revela o catálogo opaco por baixo. Não há transparências aninhadas nem uma superfície translúcida com todos os 120 cards. A lista não recebe opacity, transform ou animação de bordas. Navegadores com `animation-timeline` e `animation-range` usam a linha de tempo de rolagem nativa. Nos demais, um único `requestAnimationFrame` atualiza apenas a opacidade e a escala da capa, sem leituras de layout no gesto e sem trabalho visual após a transição. A âncora `#sabores` é independente das camadas animadas. A altura é medida na entrada e permanece estável durante a rolagem/busca: barras do navegador e teclado não recalculam o percurso. Mudanças de largura/orientação e resize no topo podem recalibrá-la. Os links da capa e de retorno percorrem a transição em 740 ms, usando o mesmo requestAnimationFrame; o navegador não disputa uma segunda animação de scroll. Toque, roda do mouse, teclas de rolagem e Escape interrompem o percurso. Ao concluir, a URL e o foco acompanham o destino. A rolagem manual permanece nativa.

Com redução de movimento, a abertura usa uma logo estática breve e as seções ficam em fluxo normal. Telas inicialmente menores que 420 px de altura também usam fluxo normal para evitar cortar o conteúdo. A busca e os filtros continuam imediatos; os 120 textos são locais e não precisam de carregamento remoto. A foto principal carrega com prioridade, sem filtros raster em tempo real, e o logotipo do rodapé usa carregamento tardio. Um IntersectionObserver evita pintar cards distantes da tela: preserva suas dimensões reais, conteúdo e acessibilidade, sem alturas estimadas ou remoção de sabores. O foco revela o card imediatamente; sem suporte ao observador todos permanecem visíveis. Os testes E2E amostram o percurso do botão, verificam geometria/opacity, simulação de barras/teclado e fallback, além dos estados finais. Emulação não substitui a avaliação de fluidez em um iPhone físico.

A saída do loading volta a iniciar as animações da capa: fotografia com aproximação suave e textos/botão com entrada em sequência. O disparo ocorre quando a capa é descoberta, inclusive ao pular a abertura. Com redução de movimento, esses efeitos permanecem desativados. Os efeitos não deixam transformações persistentes que disputem o hover do botão.

## Conteúdo e origem

Os nomes, descrições tradicionais e ingredientes dos 120 sabores foram preservados do site fornecido por Lukka, [cara-de-mau-cardapio.vercel.app](https://cara-de-mau-cardapio.vercel.app/) (consultado em 19/09/2026). O [cardápio oficial de referência](https://sabores.carademau.com.br/) é indicado no rodapé. Ainda não houve auditoria completa entre esses registros e a disponibilidade atual; confirme com a equipe.

O logotipo veio de `carademau.com.br/images/logoCaraDeMau_bg-dark.svg`, e a fotografia da tripulação de `carademau.com.br/images/imgPlaceholder6.png`. São imagens do Cara de Mau, com direitos reservados no site de origem. As fontes Cinzel e DM Sans são servidas localmente com suas licenças em `public/assets/`.

## Protótipo anterior

`npm run build` ainda gera o Worker/D1 anterior em `dist/`; `demo/` mantém a simulação local com perfis e pedidos fictícios. Esses arquivos não entram no site publicado pelo alvo `npm run build:vercel`. Para o histórico técnico, consulte [INTEGRACAO-TI.md](INTEGRACAO-TI.md) e [VERCEL-TI.md](VERCEL-TI.md).
