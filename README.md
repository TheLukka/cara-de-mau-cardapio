# Cardápio digital · Cara de Mau

Protótipo de cardápio para os tablets do rodízio do Cara de Mau, em Gramado. Mostra os 120 sabores com busca por nome ou ingrediente, filtros por categoria, favoritos e modo escuro.

**Ver funcionando:** https://cara-de-mau-rodizio.vercel.app/

Projeto pessoal, feito por iniciativa própria. Não é o cardápio oficial do restaurante, e a marca, o logo e as fotos pertencem ao Cara de Mau.

## Por que fiz

No rodízio, os pedidos de sabor são anotados em papel. Quis mostrar como um cardápio no tablet ajudaria o cliente a encontrar e escolher os sabores.

## O que o cardápio faz

- Busca por nome e por ingrediente
- Filtros por categoria
- Favoritos salvos no próprio aparelho
- Modo escuro (padrão) e modo claro
- Animação de abertura e transições pensadas para tablet

## Como fiz

Construí com ajuda de ferramentas de IA. Eu defini o que o cardápio precisava ter, testei no celular e no tablet, pedi as correções e publiquei.

**Ferramentas:** HTML, CSS e JavaScript · GitHub (issues e pull requests) · Vercel · Playwright (testes automáticos em celular, tablet e computador)

## O que pratiquei

- Transformar uma necessidade do dia a dia em requisitos claros
- Testar em vários tamanhos de tela e apontar o que estava errado
- Organizar mudanças com issues, pull requests e versões de teste antes de publicar
- Reduzir o escopo: a ideia começou com pedidos pelo tablet, cozinha e impressão, e ficou só no cardápio de consulta

## Rodar no computador

```bash
npm ci
npm run dev
```

Depois abra http://127.0.0.1:4173
