# Observabilidade do cardápio visual — decisão pendente

## Estado atual

O cardápio publicado na Vercel é estático e somente de consulta: não há API de pedidos, banco, mesa ou cozinha. O GitHub Actions verifica código, cobertura local dos favoritos e testes Playwright; a Vercel informa o estado dos deploys. **Nenhum SDK de Sentry, Datadog, New Relic ou OpenTelemetry está instalado, configurado ou enviando dados de visitantes.** Codecov também não recebe cobertura enquanto `CODECOV_TOKEN` não for configurado.

## O que cada opção acrescentaria

| Opção | Uso neste site | Pré-requisito / cuidado |
| --- | --- | --- |
| Sentry Browser | Erros de JavaScript no navegador, útil se uma falha impedir a consulta. | Projeto e DSN, política de quais dados são enviados, volume e custo aprovados. [Documentação Sentry](https://docs.sentry.io/platforms/javascript/guides/browser/). |
| Datadog RUM | Monitoramento detalhado de experiência e jornadas de visitantes. | Aplicação RUM, `applicationId` e `clientToken`, avaliação de coleta e custo. [Configuração Datadog](https://docs.datadoghq.com/real_user_monitoring/application_monitoring/browser/setup/client/). |
| New Relic Browser | Agente de navegador com erros e desempenho. | Conta e snippet/agente gerado no painel, avaliação de coleta e custo. [Instalação New Relic](https://docs.newrelic.com/docs/browser/browser-monitoring/installation/install-browser-monitoring-agent/). |
| OpenTelemetry Browser | Instrumentação/exportação customizadas. | Instrumentação de navegador ainda experimental e destino/collector próprio. [Guia OpenTelemetry](https://opentelemetry.io/docs/languages/js/getting-started/browser/). |

Instalar os quatro juntos duplicaria coleta e peso no carregamento sem um problema operacional definido. Para este site, começar pelo estado dos deploys e testes no GitHub é suficiente para a fase de apresentação. Se o cardápio for adotado de fato e for necessário acompanhar erros dos aparelhos, a primeira proposta é **escolher um único serviço de erros de navegador, como Sentry**, após o responsável avaliar dados enviados, retenção, custo e acesso da equipe. Isso é uma recomendação, não uma instalação.

## Antes de ativar qualquer coleta externa

1. Lukka e o responsável de TI decidem o objetivo: erros apenas ou também métricas de experiência, e quem responderá aos alertas.
2. Escolhem **um** fornecedor e aprovam conta, custo, dados coletados e texto de privacidade/consentimento apropriado. Não cole tokens no chat nem no repositório.
3. Abrem nova tarefa/PR de instrumentação, isolada do cardápio, com configuração por ambiente e sem session replay ou captura de conteúdo de busca por padrão.
4. Validam que o Preview não envia dados inadvertidamente, testam um erro fictício e conferem o registro no painel aprovado antes de qualquer merge na produção.

Rastreamento: [Issue #8](https://github.com/TheLukka/cara-de-mau-cardapio/issues/8). Nenhuma permissão para monitorar visitantes ou contratar serviços é presumida aqui.
