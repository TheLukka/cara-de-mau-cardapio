# Cara de Mau · Cardápio de sabores

Cardápio visual responsivo com 120 sabores, busca por nome e ingrediente, filtros por categoria, modo escuro padrão com opção clara e favoritos salvos no próprio navegador. O alvo da Vercel é **somente consulta**: favoritos não são pedidos; não há seleção de fatias, login, mesas, cozinha, banco ou impressão. A escolha do tema e os favoritos não sincronizam entre aparelhos e podem desaparecer ao limpar os dados do navegador. Ingredientes e disponibilidade devem ser confirmados com a equipe.

O protótipo antigo de pedidos permanece no repositório para estudo, sem ser enviado no build da Vercel. O fluxo de pedidos não foi aprovado para uso operacional no rodízio.

## Estado da publicação

- Repositório principal: [TheLukka/cara-de-mau-cardapio](https://github.com/TheLukka/cara-de-mau-cardapio), privado.
- Projeto conectado à Vercel: `cara-de-mau-rodizio-demo`.
- Produção atual: [abrir cardápio](https://cara-de-mau-rodizio.vercel.app/). O endereço sem `demo` foi associado em 07/10/2026 à produção do mesmo projeto Vercel e acompanhará os próximos deploys Git. O build mantém favoritos, animações e tema escuro padrão, sem o protótipo de pedidos.
- O [endereço anterior](https://cara-de-mau-rodizio-demo.vercel.app/) permanece disponível para preservar links existentes. O nome interno do projeto Vercel continua `cara-de-mau-rodizio-demo`; não é preciso criar outro projeto ou comprar domínio.
- A integração Git cria um Preview a cada atualização de branch. O merge na `main` pode atualizar a produção; não deve ser feito automaticamente.
- [Instruções para agentes](AGENTS.md) · [Fluxo de Issues e PRs](docs/FLUXO-AGENTE.md) · [Histórico da migração](docs/MIGRACAO-GITHUB.md).
- [Segurança e responsabilidades das contas/DNS](docs/SEGURANCA.md). Os reforços da Issue #17 exigem revisão do PR antes de atualizar produção; não representam proteção de conta ou domínio já configurada.

## Executar e validar

Use Node.js 24 e o lockfile:

```bash
npm ci
npm run verify
npm run dev
```

Abra `http://127.0.0.1:4173`. O comando `dev` reconstrói `vercel-dist/` e serve o cardápio. Após modificar os arquivos, pare e reinicie o servidor. Não são necessárias variáveis de ambiente para esse alvo.

`npm run verify` confere sintaxe, executa testes dos protótipos preservados e verifica o build estático do cardápio. O GitHub Actions também executa esses checks nos PRs e audita todas as dependências com `npm audit --audit-level=moderate`; alertas moderados ou superiores impedem o check de passar. A auditoria é datada, não uma garantia de invulnerabilidade.

`npm run verify` inclui Biome nos fontes do cardápio, Knip para código/dependências não usados, testes unitários e de integração e um contrato que impede rotas de pedido no build estático. O uso aprovado é em tablets Samsung: o CI instala Chromium e valida desktop, celular e tablets com toque em retrato (800 × 1280) e paisagem (1280 × 800). Essas telas são representativas; a fluidez no aparelho físico deve ser conferida pelo TI. `npm run test:e2e` mantém também o projeto iPhone WebKit para execução manual, opcional por decisão de Lukka em 03/10/2026; instalar esse motor quando for usá-lo. O servidor local aplica os mesmos cabeçalhos de segurança do `vercel.json`, para detectar incompatibilidades antes de publicar. `npm run test:coverage` gera relatório LCOV dos testes de favoritos. O envio opcional ao Codecov só é ativado se o responsável configurar `CODECOV_TOKEN` para este repositório privado; não há envio atualmente confirmado. `commitlint` verifica as mensagens dos commits novos em PRs.

O pacote público `arch-contract` atende projetos TypeScript, mas o cardápio usa JavaScript; aqui o contrato é um teste do artefato publicado. `npm run test:mutation` roda Stryker nos favoritos sob demanda (mais demorado que o check de cada PR). [Observabilidade](docs/OBSERVABILIDADE.md): nenhuma das quatro plataformas foi instalada sem definição de provedor, privacidade e autorização do TI (Issue #8).

## Onde editar

| Caminho | Função |
| --- | --- |
| `catalog/index.html`, `catalog/styles.css`, `catalog/motion.js`, `catalog/launch.js`, `catalog/theme.js`, `catalog/app.js`, `catalog/favorites.js` | Interface, modo escuro, animação de abertura/rolagem e favoritos locais |
| `public/menu.js` | Nomes, descrições, ingredientes e categorias dos 120 sabores |
| `public/assets/` | Logotipo, fotografia e fontes locais |
| `scripts/build-vercel.mjs` | Copia somente os arquivos do cardápio para `vercel-dist/` |
| `public/`, `demo/`, `server/`, `db/`, `drizzle/` | Protótipos anteriores de pedidos, fora do build da Vercel |
| `tests/` | Testes do catálogo e dos protótipos |

Não edite arquivos gerados em `vercel-dist/` ou `dist/`. O build da Vercel contém uma única página e assets; URLs antigas como `/login`, `/mesas` e `/cozinha` não fazem parte dele.

A pedido de Lukka, a abertura anterior foi restaurada com logo, órbita, brilho dourado, texto e indicador animado. O tempo mínimo normal passou de 2,3 para 3,3 segundos (+1 segundo), com saída de 720 ms. Seu controle (`launch.js`) é um arquivo local carregado antes dos scripts diferidos, compatível com a CSP `script-src 'self'` da Vercel. O tempo começa com a logo pronta para renderizar; a espera por recursos tem limite de 3,6 segundos. Pular/Escape, redução de movimento (logo estática breve) e links diretos foram preservados. A revisão seguinte mantém esse loading e altera somente a passagem da capa ao cardápio; emulação não garante o desempenho no aparelho físico.

A passagem ao cardápio segue uma coreografia de mapa: a fotografia aproxima, as duas linhas do título se afastam em direções diferentes, uma rosa dos ventos gira discretamente e a folha do cardápio sobe por cima. O movimento é reversível e acompanha a rolagem nativa. A referência de projeto é a skill [Design Motion Principles](https://github.com/kylezantos/design-motion-principles): expressão da marca na passagem (Jhey), acabamento e continuidade (Jakub), navegação por teclado imediata (Emil).

A capa e os sabores compartilham uma célula de grid. A nova `.catalog-window` é sticky, opaca e recortada na altura da tela durante a transição; **somente essa janela se desloca**, nunca a lista inteira. A superfície interna também fica limitada à altura da tela nessa etapa, evitando uma camada de pintura com dezenas de milhares de pixels. Ao chegar aos sabores, ambas voltam à altura natural e a janela perde a animação/transform. Um ResizeObserver reserva a altura total quando o conteúdo muda, mantendo acesso aos 120 sabores sem medir a lista a cada frame. Os controles já expostos respondem durante a sobreposição das cenas. Não há vídeo, blur animado, nova biblioteca ou alteração do loading.

Navegadores com `animation-timeline` e `animation-range` usam a linha de tempo de rolagem nativa. Nos demais, um único requestAnimationFrame atualiza o tempo das mesmas animações CSS pausadas pela Web Animations API, sem duplicar a coreografia nem propagar variáveis a todos os cards. As animações são coletadas apenas na configuração e na entrada/saída do estado final; não há leituras de layout da lista no loop. A âncora `#sabores` é independente das camadas. Barras do navegador e teclado não recalculam o percurso no meio do gesto; mudanças de largura/orientação e resize no topo podem recalibrá-lo. Cliques/toques nos links percorrem a cena em 900 ms e podem ser interrompidos com toque, roda, teclas de rolagem ou Escape. Ativação por teclado chega imediatamente ao destino. A URL e o foco acompanham o destino.

Com redução de movimento, a abertura usa uma logo estática breve e as seções ficam em fluxo normal. Telas inicialmente menores que 420 px de altura também usam fluxo normal para evitar cortar o conteúdo. A busca e os filtros continuam imediatos; os 120 textos são locais e não precisam de carregamento remoto. A foto principal carrega com prioridade, sem filtros raster em tempo real, e o logotipo do rodapé usa carregamento tardio. Um IntersectionObserver evita pintar cards distantes da tela: preserva suas dimensões reais, conteúdo e acessibilidade, sem alturas estimadas ou remoção de sabores. O foco revela o card imediatamente; sem suporte ao observador todos permanecem visíveis. Os testes E2E amostram o percurso do botão, verificam geometria/opacity, simulação de barras/teclado e fallback, além dos estados finais. Emulação não substitui a avaliação de fluidez em um iPhone físico.

A saída do loading volta a iniciar as animações da capa: fotografia com aproximação suave e textos/botão com entrada em sequência. O disparo ocorre quando a capa é descoberta, inclusive ao pular a abertura. Com redução de movimento, esses efeitos permanecem desativados. Os efeitos não deixam transformações persistentes que disputem o hover do botão.

Na navegação do cardápio, o botão **Modo escuro** alterna a paleta de fundo, cartões e controles sem recarregar ou alterar os favoritos. O escuro é o padrão para a primeira visita e para armazenamento vazio, inválido ou bloqueado; o claro permanece disponível e uma escolha clara já salva é respeitada. Quando permitido, a escolha é lembrada apenas neste navegador. O HTML já indica o tema escuro e `theme.js` aplica a preferência salva antes da primeira pintura do cardápio, sem piscadas de tema. Sem armazenamento, a alternância funciona até recarregar. A capa e o loading permanecem com a identidade original.

## Conteúdo e origem

Os nomes, descrições tradicionais e ingredientes dos 120 sabores foram preservados do site fornecido por Lukka, [cara-de-mau-cardapio.vercel.app](https://cara-de-mau-cardapio.vercel.app/) (consultado em 19/09/2026). O [cardápio oficial de referência](https://sabores.carademau.com.br/) é indicado no rodapé. Ainda não houve auditoria completa entre esses registros e a disponibilidade atual; confirme com a equipe.

O logotipo veio de `carademau.com.br/images/logoCaraDeMau_bg-dark.svg`, e a fotografia da tripulação de `carademau.com.br/images/imgPlaceholder6.png`. São imagens do Cara de Mau, com direitos reservados no site de origem. As fontes Cinzel e DM Sans são servidas localmente com suas licenças em `public/assets/`.

## Protótipo anterior

`npm run build` ainda gera o Worker/D1 anterior em `dist/`; `demo/` mantém a simulação local com perfis e pedidos fictícios. Esses arquivos não entram no site publicado pelo alvo `npm run build:vercel`. Para o histórico técnico, consulte [INTEGRACAO-TI.md](INTEGRACAO-TI.md) e [VERCEL-TI.md](VERCEL-TI.md).
