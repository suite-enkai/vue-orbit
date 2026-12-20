# Revisão de compatibilidade com o design system

A interface usa os tokens de `src/assets/style.css` e os componentes de
`src/shared/ui`. As telas devem preferir variantes e tamanhos existentes;
classes locais descrevem a composição da tela, sem criar uma versão visual
paralela de Button, Input, Badge, Select ou Alert.

## Padronização aplicada

- Cabeçalho e navegação usam Button com `as-child` para manter links reais, URL,
  teclado e `aria-current`.
- Preferências fora do cabeçalho, Terminal, chamada do rodapé e ações iniciais
  usam os tamanhos e variantes compartilhados.
- Games e Cinema acompanham claro/escuro e a paleta do aplicativo. Seus controles
  usam Button; pesquisa usa Input. Capas e cartazes mantêm suas cores originais.
- A sessão do Cinema usa Select com lista teleportada, opções identificadas,
  rótulo acessível e suporte a teclado. O CRM usa Checkbox sobre Reka UI.
- Filtros do CRM e legendas interativas dos gráficos usam Button; badges de
  candidatos usam variantes compartilhadas em vez de paletas locais.
- Mensagens de erro herdam Alert destructive. Não possuem uma segunda paleta
  vermelha que substitua o tema, nem botões redesenhados dentro da mensagem.
- Texto comum usa a escala tipográfica do tema. Abas se acomodam por layout;
  não reduzem fonte e padding de cada controle para caber no celular.

## Exceções funcionais preservadas

- O cabeçalho restaura a cápsula da versão anterior, com superfície translúcida,
  sombras e indicador arredondado da rota ativa. Marca, links e preferências
  embutidas ajustam o espaçamento e o raio para compor a mesma barra. Em telas
  estreitas, os links ocupam uma segunda linha dentro do cabeçalho.
- Cartões clicáveis com imagens e descrições usam Button com altura automática,
  conteúdo em coluna, padding zero na imagem e alinhamento à esquerda. Cards de
  plataforma e preço usam altura automática para conteúdo em mais de uma linha.
- Atalhos laterais do Cinema e do CRM permitem quebra de texto e altura automática para
  acomodar os nomes completos em todos os idiomas sem sobreposição.
- Assentos usam variantes de Button com tamanho ajustado à célula do mapa de
  oito colunas. Seleção e ocupação continuam expostas por aria-pressed/disabled.
- Inputs de pesquisa reservam padding à esquerda para o ícone sobreposto. A
  posição do ícone é centralizada verticalmente em relação ao Input padrão.
- Imagens de destaque possuem scrim preto e texto branco para manter contraste
  independente da capa. Essas cores pertencem ao tratamento da mídia, não à
  interface de controles. Botões sobre a mídia usam variantes compartilhadas.
- Gráficos mantêm geometria SVG, cores `chart-*`, indicadores de dados, tamanhos
  proporcionais ao viewBox e valores calculados em runtime.
- O botão de voltar ao topo mantém sua dimensão e formato circular para envolver
  o anel de progresso. A marca interativa do rodapé mantém seu desenho e neon,
  que representam o conteúdo demonstrativo do easter egg.
- Animações de entrada, indicador da rota e feedback de atualização de dados
  permanecem onde comunicam navegação ou mudança de estado; respeitam a
  preferência de movimento reduzido. O componente de erro mantém variantes de
  densidade e composição por contrato público.
- Disclosure nativo (`details/summary`) permanece nos guias por já oferecer o
  comportamento acessível de expansão, sem um componente equivalente instalado.

## Verificação

Os testes existentes cobrem navegação, temas, idiomas, reserva local, filtros,
modais e exportação demonstrativa. A API Business é substituída por fixtures
nos testes; validação de interface não comprova um backend real.
