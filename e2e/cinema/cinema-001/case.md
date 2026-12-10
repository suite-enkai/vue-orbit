# cinema-001 — Cinema na Demo

Implementação: IMPLEMENTED. Execução: PASSED.

Pré-requisitos: dependências e navegadores Playwright instalados. Dashboard de Business interceptado com dashboardData; catálogo, assentos ocupados, sessões e preços de Cinema locais e fictícios. Imagens são servidas localmente de public/images; não há links de trailer nem serviço de compra.

1. Entrar por Demo e navegar com seta direita de Games para Cinema.
2. Conferir B7 e B8 selecionados, total BRL, assento ocupado desabilitado e IDs únicos.
3. Alternar assentos por teclado, adicionar combo e conferir total.
4. Alterar horário e filme, garantindo isolamento dos assentos e cancelamento da confirmação anterior.
5. Simular reserva, conferir sucesso e impedir repetição sem mudança do pedido.
6. Exercitar busca, favoritos, estado vazio, recuperação e tradução.
7. Revisar desktop escuro e celular claro, com movimento reduzido, foco dos atalhos e ausência de overflow em 320 px.

Limpeza: contextos isolados. Dados, favoritos, combos e reserva duram apenas enquanto Cinema está montado. Não são persistidos no backend ou no navegador. Os testes não validam pagamentos, reservas reais ou reprodução dos trailers.
Unitários: `src/features/Cinema/__tests__/CinemaFeature.spec.ts` e teste de abas da Demo.

## Execução — 2026-12-09 (America/Sao_Paulo)

Ambiente: preview de produção local, dashboard de Business mockado e Cinema com dados locais. Os testes funcionais usam catálogo e ocupação determinísticos. A captura visual aguarda as imagens externas, portanto confirma apenas a disponibilidade dos cartazes nessa execução.

- `vp check` e `vp run build`: PASSED.
- `vp test --run --coverage`: 151 PASSED, 100% de statements, branches, functions e lines.
- `CI=1 vp run test:e2e e2e/cinema e2e/demo --project=chromium --project=webkit --workers=2 --retries=0`: 18 PASSED, sem retries (37,7s).
- Após ajustar o enquadramento do destaque e aguardar os cartazes na captura, `CI=1 vp run test:e2e e2e/cinema --project=chromium --project=webkit --workers=2 --retries=0`: 6 PASSED, sem retries (15,9s).
- Evidências revisadas: `test-results/cinema-chromium-desktop.png`, `test-results/cinema-webkit-desktop.png`, `test-results/cinema-chromium-mobile.png`, `test-results/cinema-webkit-mobile.png`. Desktop escuro em 1440 px e celular claro em 320 px, sem overflow horizontal. Relatório em `playwright-report/index.html`.
