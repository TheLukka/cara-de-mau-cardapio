# Segurança do cardápio de consulta

Esta revisão é limitada ao código, build e respostas observadas. Não é um pentest completo nem uma garantia de invulnerabilidade. Não autoriza comprar domínio, contratar serviços ou alterar produção automaticamente.

## Escopo público

- O endereço atual é https://cara-de-mau-rodizio-demo.vercel.app/ . Em 30/09/2026, sua resposta HTTPS confirmou CSP, `nosniff`, política de referer e HSTS da plataforma.
- A versão publicada não recebe pedidos nem usa banco, autenticação ou informações de clientes. Favoritos e tema ficam somente no navegador; não são segredos nem controles de acesso. Em aparelhos compartilhados, podem permanecer para a próxima pessoa.
- Imagens, fontes, scripts e cardápio são públicos por definição. Um repositório privado não impede copiar os arquivos que o navegador precisa receber.
- `noindex`/`robots.txt` só orientam buscadores: não escondem uma página nem substituem login.

## Reforços da Issue #17

As alterações só chegam à produção após revisão e merge autorizado do PR:

- A CSP permite scripts locais sem `unsafe-inline`/`unsafe-eval`; bloqueia conexões da aplicação, formulários, URL-base, plugins, frames filhos e workers desnecessários.
- Estilos inline continuam permitidos porque a coreografia altera estilos no navegador. Não retirar essa exceção sem verificar as animações. Uma CSP reduz riscos, mas não substitui escapar dados nem proteger a conta que publica o código.
- Frames ancestrais ficam limitados à própria origem, com `X-Frame-Options: SAMEORIGIN` para compatibilidade. Não ampliar essa regra sem uma decisão específica.
- A política de permissões desabilita câmera, microfone, localização, pagamento, USB e sensores não usados, quando suportada pelo navegador.
- O build tem lista explícita de assets, preserva licenças e rejeita links simbólicos nos assets aprovados. Arquivos adicionais no diretório não são publicados.
- Testes de contrato e de navegador verificam os limites; dados fictícios de busca/favoritos não devem virar HTML executável. Os testes de navegador usam a mesma CSP no servidor local, não uma varredura de visitantes reais.

O GitHub Actions usa token somente de leitura, checkout sem persistir credenciais e SHAs fixos para checkout/setup-node. Na correção da Issue #18, o upload opcional do Codecov também recebeu SHA fixo, resolvido da referência oficial `v5` em 30/09/2026. O upload continua desativado sem `CODECOV_TOKEN`; definir privacidade/fornecedor antes de configurá-lo. Não existe credencial de deploy neste workflow: a integração Git nativa da Vercel publica o resultado.

### Dependências — correção da Issue #18

Em 30/09/2026, a auditoria inicial completa retornou 6 dependências com alertas moderados. A correção usa overrides específicos: `@esbuild-kit/core-utils` passa a usar `esbuild@0.25.12`, já usado pelo próprio Drizzle, e `typed-rest-client` usa `qs@6.16.0`. O lockfile deixou de instalar a cópia vulnerável de esbuild e seus binários; não houve downgrade do Drizzle nem troca das dependências diretas.

Após `npm ci`, `npm audit --audit-level=moderate` retornou **zero vulnerabilidades conhecidas** e `npm run verify` passou. O CI também executa a auditoria completa e falha para alertas moderados ou superiores. Esse resultado é datado e depende dos advisories conhecidos: não garante ausência de riscos. Os pacotes legados esbuild-kit ainda estão depreciados, fora do artefato público; reavaliar os overrides quando o Drizzle atualizar sua cadeia. O gerador Drizzle deve ser verificado somente em cópia temporária, sem escrever migrações no repositório ou acessar banco real.

Em 11/12/2026, novos alertas nas ferramentas de desenvolvimento (1 crítico, 1 alto e 8 moderados) foram corrigidos com `npm audit fix` e overrides: `qs@6.17.2`, `minimatch@11.0.12` e `glob@15.0.3`. Nenhuma dependência direta mudou de versão, e `npm audit` voltou a retornar zero vulnerabilidades.

## Checklist do titular e do TI — não confirmado nesta revisão

- [ ] Ativar/conferir autenticação de dois fatores no Google, GitHub e Vercel; guardar códigos de recuperação fora do chat e do repositório.
- [ ] Revisar pessoas, aplicativos e integrações autorizados. Manter acesso somente ao repositório/projeto necessário.
- [ ] Proteger a `main` com PR e checks de CI (`verify`, `browser`) e Vercel, conforme plano e permissões; instruções no AGENTS.md não são uma barreira técnica.
- [ ] Conferir acesso aos previews, alertas de uso/custos e avisos de segurança das dependências. Não exigir login dos clientes no cardápio público.
- [ ] Antes de adicionar monitoramento externo, decidir provedor, privacidade, dados enviados e responsável (Issue #8). Nenhuma das quatro plataformas está sendo apresentada como ativa.
- [ ] Definir responsável pelo domínio e sua renovação. Configurar somente o subdomínio aprovado, sem mudar DNS de e-mail ou do site principal.

Não foi possível consultar as configurações privadas pelo conector Vercel nesta revisão. Nenhuma regra nova do Firewall foi publicada ou proteção desativada. A Vercel documenta mitigação automática de DDoS em todos os planos; isso não equivale a uma auditoria de regras personalizadas da conta. Não aplicar limites cegos por IP: vários aparelhos podem compartilhar o mesmo Wi-Fi/IP.

## Domínio

`carademau.cardápio.com.br` depende de controlar **cardápio.com.br**. Não é um endereço livre fornecido pela Vercel. `cardapio.carademau.com.br` depende do DNS de **carademau.com.br** e da autorização do responsável. Nenhum desses domínios foi registrado, associado ou teve DNS alterado nesta revisão. O endereço Vercel continua disponível enquanto o TI decide.

## Se houver incidente

1. Avisar o titular/TI e guardar os horários, URLs e evidências sem divulgar credenciais ou dados pessoais.
2. Se uma conta for comprometida, revogar sessões/aplicativos suspeitos e rotacionar as credenciais afetadas pelos fluxos oficiais; remover um token do arquivo não invalida o token nem apaga o histórico Git.
3. Para uma regressão de código, escolher a última versão aprovada no histórico e abrir um PR de reversão ou autorizar rollback na Vercel. Não usar force push nem apagar histórico para esconder o incidente.
4. Durante ataque, o titular/TI revisa os eventos do Firewall e decide as ações. Regras novas devem ser testadas primeiro em observação; desafios globais podem impedir o acesso de clientes.

## Referências oficiais

- https://vercel.com/docs/domains/working-with-domains/add-a-domain
- https://vercel.com/docs/vercel-firewall/ddos-mitigation
- https://docs.github.com/en/authentication/securing-your-account-with-two-factor-authentication-2fa/configuring-two-factor-authentication
