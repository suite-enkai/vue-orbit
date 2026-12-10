# footer-easter-egg-001 — Preenchimento neon da marca

- Implementação: IMPLEMENTED.
- Execução: PASSED.
- Data: 2026-12-09, America/Sao_Paulo.
- Pré-condições: dependências, build e Chromium/WebKit instalados.
- Escopo: marca decorativa na Home, 390/1440 px, temas claro/escuro,
  movimento reduzido no celular e transição normal no desktop.
- Sem API. Eventos de roda reais do navegador; o toque é validado com eventos
  sintéticos nos unitários, sem comprovar comportamento em um aparelho físico.
- Limpeza: contextos isolados encerrados pelo Playwright. Nenhuma persistência.

## Passos e resultados

1. Abrir Home e rolar pela metade: nome sem preenchimento, inclusive ao rolar.
2. Chegar ao fim e continuar rolando 240 px: carga de 20% e recorte de 80%
   a partir do topo, revelando a cor de baixo para cima. Capturar a marca.
3. Continuar mais 1200 px: carga limitada a 100%, degradê completo e brilho.
   Capturar a interface; auditar unicidade e prefixo de todos os IDs do DOM.
4. Rolar para cima: reiniciar em zero.
5. Carregar e acionar Voltar ao topo: esconder o controle e zerar a marca.
6. Carregar e navegar para Sobre: reiniciar o efeito.

Unitários: `src/shared/components/__tests__/TheFooterWordmark.spec.ts` verificam
limiar do fim, clamp, wheel em pixels/linhas/páginas, zoom e horizontal ignorados,
reset por rolagem/resize/histórico, toque sintético e limpeza dos listeners.

## Execução

Comando: `CI=1 vp run test:e2e e2e/footer-easter-egg --project=chromium --project=webkit --workers=2 --retries=0 --reporter=line`.
Capturas: `/private/tmp/vue-orbit-easter-egg-{partial|full}-{390|1440}-{light|dark}-{chromium|webkit}.png`.

- Primeiro cenário móvel no Chromium detectou uma sequência de teste sem
  aguardar a rolagem nativa: a roda emitida no meio da página chegava depois
  do salto ao rodapé e somava 10% adicionais. A etapa agora aguarda a posição
  mudar antes de ir ao fim; a aplicação não precisou ser alterada.

- Revisão visual: alinhamento da linha da marca ajustado à base do contêiner
  para o preenchimento parcial ser visível desde a base das letras no celular.

- Suíte completa: 111 passaram e 1 falhou no primeiro cenário móvel do
  Chromium pelo evento de roda pendente descrito acima. Os outros sete casos
  do easter egg e os oito de voltar ao topo passaram. Repetição do fluxo com
  a espera por mudança de posição e o alinhamento visual final em andamento.
- Unitários: 166 passaram, cobertura 100% nos quatro indicadores configurados.

- Validação final do fluxo: 8 passaram em Chromium/WebKit (15,2 s), sem
  retries ou skips, no build com o alinhamento final. A falha de sequência
  de roda não se repetiu. Capturas de preenchimento parcial e completo
  revisadas em desktop/mobile e claro/escuro. `vp check` e build passaram.

## Transformação sunset após 50% — 2026-12-09

- Referência: contornos neon e palmeiras sobre céu azul/rosa/dourado. Arte
  vetorial própria em `src/assets/wordmark-sunset.svg`, recortada pelas letras.
- Até 50%, camada nova invisível. Em 75%, transformação com opacidade 0,5.
  Em 100%, palmeiras, céu e contornos completos. Subir reinicia ambas as camadas.
- Unitário adicional cobre 0/50/75/100% e reset; E2E verifica opacidade real,
  atributos, unicidade de IDs e capturas nos dois temas e viewports.

- Transformação 50/75/100%: 8 casos passaram em Chromium/WebKit (25,4 s),
  sem retries ou skips. 167 unitários passaram, com cobertura 100% nos
  quatro indicadores. `vp check` e build passaram.
- Ajuste visual solicitado: os três grupos de palmeiras usam opacidade 0,5,
  preservando a opacidade do céu e dos contornos. Captura final revisada.

- Recorte solicitado: deslocamento de 0,08 em preserva o topo da linha e
  coloca somente a base além da janela do rodapé. A máscara de carga usa
  a área visível (90% da linha), preservando o preenchimento de baixo para cima.
  E2E confere o topo da linha dentro da janela e a base abaixo da borda.

- Preferência final: palmeiras com opacidade 0,25 (25%); céu e contornos mantidos.

- Recorte: os oito cenários passaram em Chromium/WebKit (17,8 s), sem
  retries ou skips. Capturas confirmam topo inteiro e corte somente na base,
  inclusive no celular. Os 167 unitários passaram, assim como check e build.

- Deslocamento final aumentado a 0,14 em: corte maior na base, topo inteiro.
  Máscara recalibrada para os 82,5% visíveis da linha. Palmeiras a 25%.

- Acabamento final com deslocamento de 0,14 em e palmeiras a 25%: 8 cenários passaram em Chromium/WebKit (20,8 s), sem retries ou skips. Captura final revisada: topo inteiro e corte ampliado apenas na base. Check e build aprovados.

## Correção do contorno superior — 2026-12-09

A caixa da linha estava dentro da janela, mas clip-path inset(0) ainda cortava
o overshoot do O e o contorno acima dela. Em 100% as duas máscaras agora usam
none, e as camadas sunset têm folga superior com padding compensado para
preservar a posição do texto. O corte da base continua na janela externa.
Unitário e E2E verificam a liberação das máscaras no estado completo; a
validação visual confere a curva superior do O, além da geometria da caixa.

- Correção do contorno: 8 casos passaram em Chromium/WebKit (20,1 s), sem
  retries ou skips. 167 unitários passaram com cobertura 100%; check e build
  aprovados. Capturas dedicadas confirmam a curva do O completa e folga
  acima do contorno, em desktop e celular, claro e escuro.
- Evidências: `/private/tmp/vue-orbit-wordmark-contour-{390|1440}-{light|dark}-{chromium|webkit}.png`.
