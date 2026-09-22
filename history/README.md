# Histórico original do Cara de Mau

Este arquivo preserva integralmente os sete commits anteriores à importação no GitHub, com autoria, datas, árvores e identificadores originais. A main do GitHub começou por uma importação de arquivos (snapshot); os commits antigos não são ancestrais dessa nova main.

- Base publicada: `41e04c58e7e414fc12856e056272ee9604480bee`.
- Organização local anterior à migração: `08a4ca6947a4c69996edb05b9d44c0816c809afd`.
- Arquivo: `history/sites-history.bundle`.
- Tamanho: 465095 bytes.
- SHA-256: `d6ee2aa6a5d8e182968846fc61e8019788d5c76b21f418512dfbcc96c4d5063d`.
- Verificado com `git bundle verify` antes do envio; o blob enviado também conferiu com o arquivo local.

## Recuperar em uma pasta separada

Após obter esta branch com uma conta autorizada:

```bash
git bundle verify history/sites-history.bundle
git clone --branch chore/github-agent-workflow history/sites-history.bundle cara-de-mau-historico
```

Não sobrescreva a main atual nem force o envio do histórico antigo sobre ela. Esta branch é um arquivo de recuperação; desenvolva novas tarefas a partir da main atual do GitHub.
