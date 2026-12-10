# dashboard-001 — Dashboard na Demo

Implementação: IMPLEMENTED. Execução: PASSED.

Pré-requisitos: dependências e navegadores Playwright. Dados locais fictícios em `src/features/Dashboard/data/fixtures.ts`; apenas a API de Business é interceptada com dashboardData. Sem API, pagamento ou integração real no CRM.

1. Conferir a ordem Business, Dashboard, Games, Cinema e entrar por teclado na nova aba.
2. Trocar mês/semana, selecionar uma data da receita e conferir o valor acessível.
3. Buscar contatos por nome/empresa, exercitar vazio e recuperação.
4. Abrir contatos, auditar IDs incluindo o diálogo, fechar com Escape e devolver foco.
5. Mostrar referência pelo painel de preferências; navegar por teclado nas abas de leads.
6. Ocultar os segmentos de retenção, observar vazio e reativar uma série.
7. Conferir temas claro/escuro com cores computadas distintas; revisar 1440 px e 320 px, sem overflow, com movimento reduzido.
8. Conferir traduções EN/ES e isolamento das outras demonstrações.

Limpeza: contextos isolados; dados e ajustes locais reiniciam ao sair da aba. Testes não validam backend ou atividade comercial real.
Unitários: `src/features/Dashboard/__tests__/DashboardFeature.spec.ts`; contrato de composição da Demo.

## Execução — 2026-12-09 (America/Sao_Paulo)

Ambiente: preview local de produção; fixtures locais determinísticos para o CRM e dashboard de Business interceptado. Sem dependência de serviços externos para gráficos ou indicadores.

- `vp check` e `vp run build`: PASSED.
- `vp test --run --coverage`: 157 PASSED, 100% em statements, branches, functions e lines.
- `CI=1 vp run test:e2e e2e/dashboard e2e/demo e2e/cinema --project=chromium --project=webkit --workers=2 --retries=0`: 26 PASSED, sem retries (1,1 min).
- Conferidos ordem das abas, período, datas da receita, busca e recuperação, abas de leads, segmentos de retenção, diálogos e foco, linha de referência, traduções e cores computadas distintas entre os temas.
- Evidências: `test-results/dashboard-{chromium|webkit}-{light|dark|mobile}.png`; desktop em 1440 px e celular em 320 px, sem overflow. Capturas de claro e escuro revisadas. Relatório em `playwright-report/index.html`.

Revalidação final após localizar os percentuais e aplicar os tokens `chart-1`, `chart-2` e `chart-3` às séries: `vp check`, `vp run build` e `vp test --run --coverage` PASSED (157 testes, 100%). `CI=1 vp run test:e2e e2e/dashboard --project=chromium --project=webkit --workers=2 --retries=0`: 8 PASSED, sem retries (19,9s). Evidências atualizadas nos mesmos seis arquivos de captura.

## Ajuste — Select e legenda (2026-12-09, America/Sao_Paulo)

O filtro de período usa o componente Select compartilhado (Reka UI), com lista teleportada, teclado e retorno de foco. A legenda da receita segue o ponto ativo em X e Y, com limites CSS para permanecer na área do gráfico nas extremidades e em 320 px. IDs existentes preservados e novos limites/opções registrados em TAGS.md.

`vp check`, `vp run build` e `vp test --run --coverage`: PASSED; 157 testes, 100%. `CI=1 vp run test:e2e e2e/dashboard --project=chromium --project=webkit --workers=2 --retries=0`: 10 PASSED, sem retries (22,8s). Conferidos o menu por teclado, IDs com a lista aberta e alinhamento real da legenda ao índice no começo, meio e final, em desktop e celular.

Revisão visual adicional: `CI=1 vp run test:e2e e2e/dashboard --project=chromium --project=webkit --workers=2 --retries=0 -g 'temas|legenda acompanha'`: 4 PASSED, sem retries (17,7s). Menu aberto revisado nos temas claro e escuro e captura do gráfico no índice intermediário. Evidências: `test-results/dashboard-select-{chromium|webkit}-{light|dark}.png` e `test-results/dashboard-tooltip-{chromium|webkit}.png`.
