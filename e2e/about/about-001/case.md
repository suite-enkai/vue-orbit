# about-001 — Guia visual de cores e temas

- Implementação: IMPLEMENTED.
- Execução: PASSED.
- Data: 2026-12-09, America/Sao_Paulo.
- Spec: `e2e/about.spec.ts`, preservado no caminho existente.
- Pré-condições: dependências instaladas, build local, Chromium e WebKit.
- Dados: sem serviços externos ou mocks de backend. Contextos isolados do Playwright.
- Escopo: navegação real até Sobre, três idiomas, 390/1440 px, claro/escuro/sistema.

## Passos e resultados esperados

1. Entrar pela Home e conferir autoria, link, nomes dos tokens e título da prévia nos três idiomas.
2. Selecionar Claro: registrar as cores calculadas do cartão e da variante principal.
3. Selecionar Escuro por Enter: cores mudam; escolha persiste após reload e prevalece sobre o sistema claro.
4. Conferir onze tons, seis tokens e três variantes; ausência de overflow horizontal e capturas nos dois temas.
5. Selecionar Sistema e mudar a preferência do SO: prévia acompanha a mudança.
6. Abrir o menu global: seleção sincronizada. Auditar prefixo, unicidade e correspondência de cada ID no DOM, inclusive no menu teleportado.
7. Recarregar após a troca de idioma e navegar para Demo pelo link existente.

As variantes na prévia são amostras em span, sem ações e fora da tabulação.
Não há estados de carregamento, erro ou vazio neste conteúdo estático.
Unitários: `src/features/About/views/__tests__/AboutHomeView.spec.ts`.

## Execução

- `vp install`: bloqueado inicialmente pelo cache padrão; passou usando `BUN_INSTALL_CACHE_DIR=/private/tmp/vue-orbit-bun-cache`.
- `vp env doctor`: passou.
- `vp check`: primeira execução detectou referências DOM sem tipo no spec; corrigidas usando ownerDocument. Nova execução passou.
- `vp run build`: passou; aviso de bundle maior que 500 kB.
- `vp test --run --coverage`: primeira execução com 167 aprovados e uma falha no registro de seletores; corrigido o padrão para color.tone/color.name.
- E2E: primeira tentativa bloqueada pelo sandbox ao abrir a porta 4173 (EPERM), antes de executar os testes.
- Comando: `CI=1 vp run test:e2e e2e/about.spec.ts --project=chromium --project=webkit --workers=2 --retries=0 --reporter=line`.
- Capturas: `/private/tmp/vue-orbit-about-{390|1440}-{light|dark}-{chromium|webkit}.png`.

- Validação final: `vp test --run --coverage` passou com 168 testes em 29 arquivos e 100% em statements, branches, functions e lines; nenhum teste ignorado.
- E2E com permissão para servidor local: 6 testes passaram em 15,5 s, três por navegador, sem retries ou skips.
- Revisão visual: capturas de desktop claro no Chromium e celular escuro no WebKit inspecionadas; layout legível, tokens e escala coerentes com o CSS, variantes visíveis e sem overflow horizontal.
- `vp check`: passou após as correções; build inclui o type-check da aplicação.

## Escala primary completa — 2026-12-09, America/Sao_Paulo

Implementação: IMPLEMENTED. Execução: PASSED.

A paleta passa a exibir todos os 11 tons definidos em style.css: 50, 100,
200, 300, 400, 500, 600, 700, 800, 900 e 950. Grade com três colunas no
celular, quatro em telas intermediárias e seis no desktop. Textos nos três
idiomas e TAGS.md atualizados; identificadores derivados do próprio tom.
O E2E existente verifica cada um dos 11 seletores nos modos claro/escuro,
com unicidade no documento e ausência de overflow em 390/1440 px.

`vp install`, `vp check`, `vp run build` e 168 unitários com cobertura 100%
passaram. E2E: `CI=1 vp run test:e2e e2e/about.spec.ts --project=chromium --project=webkit --workers=2 --retries=0 --reporter=line`.

Resultado: 6/6 E2E aprovados em 14,3 s, sem retries/skips. Capturas desktop
claro do Chromium e celular escuro do WebKit inspecionadas: os 11 tons estão
visíveis com seus rótulos, sem overflow. Mesmos caminhos de captura da seção
Execução. Build refeito após correção de concordância no texto português;
nenhuma alteração de comportamento após os E2E. Aviso de bundle >500 kB permanece.
