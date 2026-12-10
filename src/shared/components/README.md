# Componentes globais da aplicação

Antes de criar um componente, confira [`shared/ui`](../ui/README.md): Button, Input, Card e Dialog já existem. Componha essas primitives para construir componentes da aplicação. Um componente exclusivo de Products pertence a `features/Products/components`; use esta pasta para recursos globais ou compartilhados por diferentes áreas.

Cada componente tem sua pasta, arquivo `.vue` e `index.ts` de exportação. Use nomes que expliquem sua função. O prefixo `The` aparece nos componentes estruturais existentes, como `TheTemplate` e `TheAppError`; não crie um `BaseButton` se o Button de shadcn-vue já atende à necessidade.

## Referências existentes

- `TheTemplate`: estrutura de apresentação usada pelas features. Confira suas props e slots antes de adaptar um layout.
- `TheAppError`: apresentação de falhas e ações de recuperação; recebe contexto do chamador.
- `AppPreferences`: menus globais de idioma e aparência, compostos com shadcn-vue. O idioma altera o i18n e persiste `app.locale`; o tema usa `theme.mode`, com Claro, Escuro e Sistema. Os menus têm exemplos de teclado, foco e tradução nos testes próximos ao componente.

## Instâncias e seletores

`AppPreferences` e `TheAppError` exigem `test-scope`: uma chave semântica estável em lowercase kebab-case, única por instância simultânea.

```vue
<AppPreferences test-scope="header" />
```

Se houver outro painel simultâneo, use outro escopo, como `settings`. Não derive o escopo de rótulos traduzidos, valores aleatórios ou posição na lista. Consulte [TAGS.md](../../../TAGS.md) para os padrões existentes; mantenha a unicidade inclusive em conteúdo teleportado de menus e diálogos.

## Navegação em cápsula

`AppMenubar` reúne os links globais, com estilo inspirado na v1 da referência,
cores próprias para claro/escuro e ícones Hugeicons. É renderizada uma única vez
em `shared/App.vue`; adicione as rotas do produto em
`shared/components/AppMenubar/AppMenubar.vue`. Os links usam RouterLink e
`aria-current`, com navegação por Tab e Enter. Em telas pequenas, os ícones
ficam ocultos para preservar os rótulos e evitar rolagem horizontal.

A barra representa navegação entre páginas; por isso usa `nav` e links nativos.
O Menubar do shadcn-vue representa menus de ações e submenus, e não é necessário
para este fluxo. As preferências de idioma e tema continuam em AppPreferences.

O item Pacotes abre `/#/packages`. O catálogo e os textos são mantidos na
feature [Packages](../../features/Packages/README.md), com teste de cobertura
das dependências diretas de `package.json`.

O cabeçalho agrupa marca, `AppMenubar` e `AppPreferences` numa superfície única.
A prop `embedded` remove o contorno próprio dos dois componentes quando são
usados nesse agrupamento; o visual independente continua disponível para outros
contextos. No mobile, as mesmas instâncias ocupam duas linhas, sem duplicar
controles ou seletores.

## Rodapé editorial

`AppFooter` contém a chamada para iniciar um projeto, a marca e os grupos de
links reais da base e das bibliotecas. A prop `showCallout` controla a chamada;
`App.vue` a habilita somente na rota `Home`. Marca, links e frase permanecem em
todas as páginas. Edite os destinos no array `groups` do
componente e os textos no namespace `footer` dos três arquivos i18n. Preserve
os identificadores públicos dos grupos e links, registrados em TAGS.md.

O fundo abstrato da chamada é um asset gerado, otimizado em WebP e salvo em
`src/assets/footer-halo.webp`. Textos e controles são componentes Vue; a marca
grande ao fundo é decorativa e fica fora da árvore acessível. A frase de marca
continua em `app.tagline`.

## Terminal com cópia

`Terminal` compõe o padrão visual Terminal/Code Block com o `Button` shadcn já
existente e Hugeicons. Exibe texto simples com cabeçalho, ação de cópia e
confirmação por instância, sem realce de sintaxe ou novas dependências.
Referência: https://www.shadcn-vue.com/docs/ai-elements/terminal.

```vue
<script setup lang="ts">
import { Terminal } from '@/shared/components/Terminal'
</script>

<template>
  <Terminal code="vp install" title="Bash" test-scope="products-install" />
</template>
```

Passe o texto exato em `code`, incluindo quebras de linha. A cópia não acrescenta
prompt, título ou mensagens. Use um `test-scope` público e estável por instância;
registre o valor/padrão em TAGS.md. Não use traduções, posições ou comandos como IDs.
A confirmação aparece por 2,5 segundos somente após a API concluir. Em falha,
o texto continua selecionável e o botão permite tentar novamente. Requisições
pendentes de um conteúdo anterior não atualizam a confirmação de um novo conteúdo.
Os textos ficam no namespace `terminal` dos três idiomas. Clipboard exige suporte
do navegador em contexto seguro (HTTPS ou localhost); o componente informa falha
quando a API não existe ou o acesso é negado.
