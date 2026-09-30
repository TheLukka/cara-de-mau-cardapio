# Segurança do cardápio de consulta

Esta revisão é limitada ao código, build e respostas observadas. Não é um pentest completo nem uma garantia de invulnerabilidade. Não autoriza comprar domínio, contratar serviços ou alterar produção automaticamente.

## Escopo público

- O endereço atual é https://cara-de-mau-rodizio-demo.vercel.app/ . Em 30/09/2026, sua resposta HTTPS confirmou CSP, `nosniff`, política de referer e HSTS da plataforma.
- A versão publicada não recebe pedidos nem usa banco, autenticação, impressora ou informações de clientes. Favoritos e tema ficam somente no navegador; não são segredos nem controles de acesso. Em tablets compartilhados, podem permanecer para a próxima pessoa.
- Imagens, fontes, scripts e cardápio são públicos por definição. Um repositório privado não impede copiar os arquivos que o navegador precisa receber.
- `noindex`/`robots.txt` só orientam buscadores: não escondem uma página nem substituem login.

## Reforços da Issue #17

As alterações só chegam à produção após revisão e merge autorizado do PR:

- A CSP permite scripts locais sem `unsafe-inline`/`unsafe-eval`; bloqueia conexões da aplicação, formulários, URL-base, plugins, frames filhos e workers desnecessários.
- Estilos inline continuam permitidos porque a coreografia altera estilos no navegador. Não retirar essa exceção sem verificar as animações. Uma CSP reduz riscos, mas não substitui escapar dados nem proteger a conta que publica o código.
- Frames ancestrais ficam limitados à própria origem, com `X-Frame-Options: SAMEORIGIN` para compatibilidade. Não ampliar essa regra para integrar com tablets sem decisão específica do TI.
- A política de permissões desabilita câmera, microfone, localização, pagamento, USB e sensores não usados, quando suportada pelo navegador.
- O build tem lista explícita de assets, preserva licenças e rejeita links simbólicos nos assets aprovados. Arquivos adicionais no diretório não são publicados.
- Testes de contrato e de navegador verificam os limites; dados fictícios de busca/favoritos não devem virar HTML executável. Os testes de navegador usam a mesma CSP no servidor local, não uma varredura de visitantes reais.

O GitHub Actions já usa token somente de leitura, checkout sem persistir credenciais e SHAs fixos para checkout/setup-node. O upload opcional do Codecov ainda usa tag `v5`; antes de ativar `CODECOV_TOKEN`, revisar o fornecedor e fixar um SHA verificado. Não existe credencial de deploy neste workflow: a integração Git nativa da Vercel publica o resultado.

### Dependências — pendência da Issue #18

Em 30/09/2026, `npm audit --omit=dev --json` não encontrou alertas nas dependências de produção. A auditoria completa retornou 6 dependências com alertas moderados, sem altos/críticos: `@esbuild-kit/core-utils`, `@esbuild-kit/esm-loader`, `drizzle-kit`, `esbuild`, `qs` e `typed-rest-client`. Parte desses resultados é transitiva; não são necessariamente seis vulnerabilidades independentes. Essas ferramentas não entram no artefato estático, mas ainda precisam ser tratadas para proteger desenvolvimento/CI. Não foi aplicado `npm audit fix --force`: a troca major proposta para o Drizzle precisa de avaliação para não quebrar os protótipos preservados. O resultado desta revisão não significa que todos os riscos foram eliminados.

## Checklist do titular e do TI — não confirmado nesta revisão

- [ ] Ativar/conferir autenticação de dois fatores no Google, GitHub e Vercel; guardar códigos de recuperação fora do chat e do repositório.
- [ ] Revisar pessoas, aplicativos e integrações autorizados. Manter acesso somente ao repositório/projeto necessário.
- [ ] Proteger a `main` com PR e checks de CI (`verify`, `browser`) e Vercel, conforme plano e permissões; instruções no AGENTS.md não são uma barreira técnica.
- [ ] Conferir acesso aos previews, alertas de uso/custos e avisos de segurança das dependências. Não exigir login dos clientes no cardápio público.
- [ ] Antes de adicionar monitoramento externo, decidir provedor, privacidade, dados enviados e responsável (Issue #8). Nenhuma das quatro plataformas está sendo apresentada como ativa.
- [ ] Definir responsável pelo domínio e sua renovação. Configurar somente o subdomínio aprovado, sem mudar DNS de e-mail ou do site principal.

Não foi possível consultar as configurações privadas pelo conector Vercel nesta revisão. Nenhuma regra nova do Firewall foi publicada ou proteção desativada. A Vercel documenta mitigação automática de DDoS em todos os planos; isso não equivale a uma auditoria de regras personalizadas da conta. Não aplicar limites cegos por IP: os tablets podem compartilhar o mesmo Wi-Fi/IP.

## Domínio

`carademau.cardápio.com.br` depende de controlar **cardápio.com.br**. Não é um endereço livre fornecido pela Vercel. `cardapio.carademau.com.br` depende do DNS de **carademau.com.br** e da autorização do responsável. Nenhum desses domínios foi registrado, associado ou teve DNS alterado nesta revisão. O endereço Vercel continua disponível enquanto o TI decide.

## Se houver incidente

1. Avisar o titular/TI e guardar os horários, URLs e evidências sem divulgar credenciais ou dados pessoais.
2. Se uma conta for comprometida, revogar sessões/aplicativos suspeitos e rotacionar as credenciais afetadas pelos fluxos oficiais; remover um token do arquivo não invalida o token nem apaga o histórico Git.
3. Para uma regressão de código, escolher a última versão aprovada no histórico e abrir um PR de reversão ou autorizar rollback na Vercel. Não usar force push nem apagar histórico para esconder o incidente.
4. Durante ataque, o titular/TI revisa os eventos do Firewall e decide as ações. Regras novas devem ser testadas primeiro em observação; desafios globais podem impedir o acesso dos tablets.

## Referências oficiais

- https://vercel.com/docs/domains/working-with-domains/add-a-domain
- https://vercel.com/docs/vercel-firewall/ddos-mitigation
- https://docs.github.com/en/authentication/securing-your-account-with-two-factor-authentication-2fa/configuring-two-factor-authentication
