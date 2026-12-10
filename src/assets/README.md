# 🖼️ Pasta `assets`

Esta pasta armazena arquivos estáticos e recursos globais utilizados pela aplicação, como imagens, ícones e estilos compartilhados. Esses arquivos são acessíveis apenas no contexto global, especialmente pela pasta `shared`.

## Regras de uso

- **Uso global:** Os arquivos aqui devem ser utilizados apenas em contextos globais ou compartilhados (ex: componentes em `shared`).
- **Features isoladas:** Se uma feature específica precisar de um recurso estático, crie uma versão própria dentro da pasta da feature. Não importe diretamente de `assets` para features.
- **Manutenção:** Centralize apenas recursos que realmente serão compartilhados pela shared.

## Estrutura

- `logo.svg`: Logotipo utilizado na interface global.
- `style.css`: Arquivo de estilos base, responsável pela configuração do Tailwind CSS no projeto.

## Objetivo

A pasta `assets` facilita a organização e manutenção dos arquivos estáticos, evitando duplicidade e promovendo o reuso consciente de recursos visuais e de estilo.

## Exemplos de uso

- Imagens de logotipo exibidas em cabeçalhos ou rodapés globais.
- Folhas de estilo que afetam toda a aplicação.
