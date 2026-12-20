# Revisão transversal do design system

Implementação: IMPLEMENTED. Execução: PASSED.

Escopo: Home, cabeçalho, preferências, rodapé, Terminal, erros e as quatro abas
Demo. A política de composição e as exceções justificadas estão em
[DESIGN.md](../DESIGN.md). Os seletores novos de sessão estão em TAGS.md.

## Casos existentes exercitados

1. `menubar.spec.ts`: rotas, foco do Button delegado a links reais, temas,
   preferências, idiomas e unicidade dos seletores.
2. `vue.spec.ts`: ações da Home, rótulos acessíveis e layout nos dois temas.
3. `demo/demo-001`: Business e Games, filtros, detalhes, seleção, traduções,
   reserva de altura dos banners e integridade das imagens locais.
4. `cinema/cinema-001`: Select de sessão, assentos, favoritos, combos,
   confirmação demonstrativa e atalhos sem overflow em 320px.
5. `dashboard/dashboard-001`: Select de período, Checkbox de referência,
   modais, busca, gráficos e atalhos responsivos sem overflow.
6. `terminal.spec.ts`, `tags.spec.ts` e demais regressões: cópia, erros,
   estados pendentes, atualização e seletores estáveis.

Pré-condições: dependências e navegadores instalados; build de produção local.
Business usa `page.route` com dashboardData; imagens e catálogos são locais.
Não valida backend, compras ou reservas reais. Contextos isolados são limpos
pelo Playwright. Capturas seguem os caminhos definidos em cada spec.

## Histórico — 2026-12-16, America/Sao_Paulo

- `vp install`: dependências conferidas, sem alterações.
- Primeira checagem detectou fechamento de tag durante a migração; corrigido.
- Primeiros unitários detectaram um teste acoplado à antiga classe visual e o
  registro pendente dos seletores novos. Testes e TAGS atualizados.
- Execução com unitários e navegadores em concorrência excessiva provocou três
  timeouts de 5 segundos. Repetição com `--maxWorkers=2`: 168 testes passaram e
  100% em statements, branches, functions e lines.
- Suíte completa no primeiro build: 114 passaram; oito casos da Home detectaram
  a remoção acidental do texto Vue Orbit do link Sobre. Texto original restaurado.
- Revisão das capturas identificou atalhos longos no Cinema e no CRM sem espaço
  em 320px. Composição ajustada, mantendo as variantes compartilhadas. Novas
  asserções verificam que o conteúdo dos atalhos cabe nos controles.
- Checagem estática e build passaram após as correções. O build mantém o aviso
  já existente sobre bundle principal maior que 500 kB.

## Resultado final

- `vp check`: PASSED, sem avisos de formatação, lint ou tipos.
- `vp run build`: PASSED; permanece o aviso anterior de bundle maior que 500 kB.
- `vp test --run --coverage --maxWorkers=2`: 29 arquivos, 168 testes PASSED;
  100% em statements, branches, functions e lines.
- `CI=1 vp run test:e2e e2e/vue.spec.ts e2e/cinema e2e/demo e2e/dashboard e2e/terminal.spec.ts --project=chromium --project=webkit --workers=2 --retries=0 --reporter=line --output=/private/tmp/vue-orbit-design-e2e-final`:
  48 PASSED, sem retries ou skips (1,2 min). Cobre a correção dos oito casos da
  Home que haviam falhado, Cinema responsivo, Games, CRM e Terminal.
- Após o último ajuste de composição dos atalhos do CRM,
  `CI=1 vp run test:e2e e2e/dashboard --grep 'temas semânticos' --project=chromium --project=webkit --workers=2 --retries=0 --reporter=line --output=/private/tmp/vue-orbit-design-responsive`:
  2 PASSED (7,8s), com verificação dos atalhos em 320px e capturas nos dois temas.
- Os demais fluxos já haviam passado na execução completa de 122 casos;
  não foram repetidos após ajustes restritos aos fluxos citados acima.
- Capturas de Cinema, Games e CRM em desktop/celular foram inspecionadas. Os
  arquivos são gerados em `test-results/` pelos specs; rastros e logs das execuções
  ficam em `/private/tmp/vue-orbit-design-*`, inclusive das falhas corrigidas.
