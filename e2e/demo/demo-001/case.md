# demo-001 — Business e Games

Implementação: IMPLEMENTED. Execução: PASSED.

Pré-requisitos: dependências instaladas e navegadores Playwright disponíveis.
Dados determinísticos: dashboard via interceptação HTTP com dashboardData; catálogo Games local. Imagens Steam locais são verificadas por HTTP, sem dependência externa em runtime.

1. Abrir /#/demo e verificar os indicadores de Business.
2. Alternar com seta direita para Games e auditar todos os IDs no documento.
3. Combinar plataforma, busca e orçamento, verificar resultado vazio e limpar filtros.
4. Abrir detalhes, adicionar uma única vez, fechar com Escape e conferir foco e seleção.
5. Voltar a Business e verificar o dashboard.
6. Alternar tema e idioma, trocar banner e revisar viewport móvel sem overflow.
7. Confirmar preços, detalhes e faixas de orçamento em BRL; reduzir movimento e verificar conteúdo visível, filtros, seleção e retorno de foco.

Resultado esperado: painéis exclusivos, filtros combinados, recuperação do vazio, diálogo acessível, seleção apenas demonstrativa e layout responsivo.
Limpeza: contextos isolados pelo Playwright; preferências e seleção não são compartilhadas entre casos. A seleção é temporária e reinicia ao sair da aba.
Limites: dashboard mockado; sem validação de backend ou compra real.
Testes unitários: `src/features/Games/__tests__/GamesFeature.spec.ts`, `src/features/Demo/views/__tests__/DemoHomeView.spec.ts` e `src/features/Business/views/__tests__/BusinessHomeView.spec.ts`.

## Execução — 2026-12-09 (America/Sao_Paulo)

Ambiente: preview de produção local, dashboard HTTP mockado e catálogo Games local.

- `vp check`: PASSED; `vp run build`: PASSED.
- `vp test --run --coverage`: PASSED, 145 testes, 100% em statements, branches, functions e lines.
- Primeira tentativa de E2E: BLOCKED pelo servidor dev já aberto; preview dentro do sandbox: BLOCKED por EPERM na porta local. A execução autorizada fora do sandbox permitiu iniciar o preview.
- Rodada ampla `CI=1 vp run test:e2e --project=chromium --project=webkit`: 43 PASSED, 3 FAILED. Os casos novos revelaram uma auditoria durante o fechamento do menu de tema e ausência de retorno de foco ao card no WebKit. Corrigidos com espera pelo estado oculto e restauração explícita do foco ao acionador.
- Revalidação após os ajustes: `CI=1 vp run test:e2e e2e/demo --project=chromium --project=webkit --workers=2 --retries=0`: PASSED, 4/4, sem retries (15,3s).
- Evidências: `test-results/games-chromium-dark.png`, `test-results/games-webkit-dark.png`, `test-results/games-chromium-mobile.png`, `test-results/games-webkit-mobile.png`. Capturas desktop escuro e celular claro, com idioma inglês no celular; sem overflow horizontal. Relatório: `playwright-report/index.html`.

## Atualização — animações e BRL (2026-12-09, America/Sao_Paulo)

Implementação: IMPLEMENTED. Revalidação de navegador: PASSED.

Preços fictícios agora são definidos e formatados em BRL, incluindo os filtros de orçamento. A vitrine usa Motion para entrada, revelação das seções ao rolar, troca de banners, hover/press e contador de seleção. A preferência de movimento reduzido elimina deslocamentos, zoom e atrasos; os efeitos CSS também respeitam essa preferência. Seletores e identificadores de orçamento permanecem estáveis.

Unitários: 146 PASSED, com 100% de cobertura. IntersectionObserver é simulado no jsdom; a revelação real ao rolar é verificada no navegador.

- `vp check` e `vp run build`: PASSED.
- `CI=1 vp run test:e2e e2e/demo --project=chromium --project=webkit --workers=2 --retries=0`: PASSED, 6/6, sem retries (15,5s).
- Conferidos BRL em catálogo, banners, orçamento e detalhes; revelação real das seções ao rolar; conteúdo e controles com movimento reduzido; capturas desktop escuro e celular claro revisadas sem overflow. Evidências nos mesmos quatro arquivos `test-results/games-*.png` registrados acima.

## Atualização — altura uniforme dos banners (2026-12-09, America/Sao_Paulo)

Implementação: IMPLEMENTED. Execução: PASSED.

A área de nome e título reserva a altura do maior slide através de células sobrepostas de CSS Grid. Somente o título ativo fica visível e acessível. Isso mantém a altura e a posição do catálogo estáveis sem cortar texto quando o idioma ou a largura muda. Seletores permanecem iguais e únicos.

Validação: `vp check`, `vp run build` e `vp test --run --coverage` PASSED; 146 unitários, 100% em todas as métricas. `CI=1 vp run test:e2e e2e/demo --project=chromium --project=webkit --workers=2 --retries=0`: 12 PASSED, sem retries (22,8s). A regressão alterna os três banners nas larguras 320, 768 e 1280 px, em pt-BR, en e es, conferindo altura, posição do catálogo, um único título acessível e botão dentro do banner. Capturas desktop escuro e celular claro revisadas nos mesmos arquivos de evidência acima.

## Atualização — aviso demonstrativo (2026-12-09, America/Sao_Paulo)

Implementação: IMPLEMENTED. Execução: PASSED.

Aviso informativo do shadcn-vue acima das abas, com papel note e nome acessível.
Explica que as aplicações exemplificam o que pode ser construído com Vue Orbit.
Sem dispensar ou interromper a navegação; permanece nas quatro abas.

Validação prevista: três idiomas, celular claro (390 px), desktop escuro (1440 px),
posição acima das abas, unicidade/prefixo de seletores em todo o DOM, ausência de
rolagem horizontal e capturas para revisão. Dashboard HTTP permanece mockado;
este aviso estático não depende de backend e não possui estados de loading/erro.

Comando: `CI=1 vp run test:e2e e2e/demo --project=chromium --project=webkit --workers=2 --retries=0 --reporter=line`.
Capturas: `/private/tmp/vue-orbit-demo-notice-{390-light|1440-dark}-{chromium|webkit}.png`.

Resultado: `vp check`, `vp run build` e `vp test --run --coverage` passaram;
168 unitários e 100% em todas as métricas. O build mantém o aviso de bundle
acima de 500 kB. E2E: 16/16 passaram em 33,2 s no Chromium/WebKit,
sem retries ou skips, incluindo os quatro cenários do novo aviso.
Capturas celular claro e desktop escuro do Chromium inspecionadas: texto legível,
aviso acima das abas e layout sem overflow horizontal. Todos os três idiomas e
as quatro abas foram exercitados. Não houve alteração de backend.

## Imagens locais e navegação da Demo — 2026-12-09, America/Sao_Paulo

Implementação: IMPLEMENTED. Execução: PASSED.

Dez imagens de Games e cinco de Cinema foram baixadas em public/images,
com origens registradas em sources.json. Banners, cartazes e detalhes reutilizam
os arquivos locais. Apenas nas abas da Demo, as saídas para trailer (Cinema)
e documentação Vue (Dashboard) foram removidas. Os links de documentação,
GitHub e Suite enkai no restante da aplicação foram preservados conforme a
confirmação do usuário. Seletores cinema-trailer e crm-docs removidos de TAGS.md.

Novo caso verifica por HTTP status 200, Content-Type JPEG e conteúdo não vazio
para cada imagem; percorre as quatro abas e verifica ausência de links e
imagens de origem externa dentro de cada painel. Audita IDs e suas instâncias.
As interceptações continuam restritas à API fictícia do dashboard.

Unitários: 168 aprovados com cobertura 100%. vp check e build:worker passaram.
E2E: `CI=1 vp run test:e2e e2e/demo e2e/cinema e2e/dashboard e2e/footer.spec.ts e2e/about.spec.ts e2e/maintenance.spec.ts --project=chromium --project=webkit --workers=2 --retries=0 --reporter=line`.

Resultado: 50/50 E2E passaram em 1,3 min, sem retries ou skips,
Chromium/WebKit. As 15 imagens locais responderam com JPEG válido nos dois
navegadores; painéis sem destinos externos. Os fluxos de rodapé, Sobre e
Manutenção confirmaram os links institucionais e de documentação preservados.
A versão atualizada foi publicada no Worker vue-orbit em vue-orbit.enkai.cc.
