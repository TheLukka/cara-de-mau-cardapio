# Cara de Mau — publicação do cardápio visual

## Objetivo atual

Apresentar os sabores do Cara de Mau em um cardápio de consulta legível no celular, tablet e computador. Busca e filtros apenas ajudam a encontrar sabores. **O site não recebe pedidos**, não identifica mesas, não dá acesso à cozinha e não aciona impressoras.

A proposta anterior de solicitações por fatias não avançou para validação operacional. O código do protótipo foi preservado para referência, mas `npm run build:vercel` publica somente `catalog/`, `public/menu.js` e `public/assets/`.

## Vercel e GitHub

- Projeto Vercel existente: `cara-de-mau-rodizio-demo` no espaço `edulukauu-5012`. Reutilizar esse projeto, sem mexer no cardápio original.
- Repositório privado: `TheLukka/cara-de-mau-cardapio`; a integração Git cria Previews das branches.
- `main` é a branch de produção. A versão visual aprovada foi publicada em 29/09/2026 no commit `9969372f`; novas alterações continuam exigindo Preview, revisão e autorização antes do merge.
- `vercel.json` usa Node.js 24, `npm ci`, `npm run build:vercel` e saída `vercel-dist/`. O site estático não exige variáveis de ambiente nem banco.
- `X-Robots-Tag` e `robots.txt` pedem que mecanismos de busca não indexem esta versão. Isso não é autenticação.
- Consulte [SEGURANCA.md](docs/SEGURANCA.md) para os controles do cardápio e os itens de conta/DNS que precisam de verificação pelo titular/TI.

Não publique `npm run build` na Vercel: esse comando pertence ao protótipo Worker/D1 anterior. Não adicione uma segunda automação de deploy com token; GitHub Actions executa os testes, e a integração Git nativa gera o Preview.

## Como revisar o cardápio

1. Abra o Preview do commit mais recente indicado no PR.
2. Confira a leitura no celular e no tablet, além do computador.
3. Procure um sabor pelo nome e outro pelo ingrediente; filtre as categorias e confira os 120 registros.
4. Confirme que não há links de login, botão de pedir, configuração de mesa, painel de cozinha ou impressão.
5. Compare os ingredientes de uma amostra com o cardápio do restaurante antes de compartilhar amplamente. A lista preserva o conteúdo fornecido anteriormente e pode não refletir mudanças recentes.

Se o projeto de pedidos voltar à pauta, abra uma Issue própria. Antes de qualquer piloto, o salão, a cozinha e o TI precisariam aprovar regras de capacidade, operação do rodízio, autenticação, banco compartilhado e integração com tablets e impressoras. Os limites simulados no código anterior não validam essa operação.
