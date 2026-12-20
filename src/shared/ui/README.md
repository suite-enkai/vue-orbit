# 📦 Pasta `shared/ui`

Esta pasta reúne os componentes de interface do **shadcn-vue** utilizados no projeto, como `Button`, `Card`, `Alert`, `Spinner`, `DropdownMenu`, `Badge`, `Input`, `Progress`, `Table`, `Dialog`, `Tabs` e `Select`.

Cada componente fica em sua própria subpasta, com os arquivos Vue e um `index.ts` para exportação. O código desses componentes faz parte do projeto e pode ser adaptado conforme necessário.

## Uso

Importe os componentes pelo alias `@/shared/ui`:

```vue
<script setup lang="ts">
import { Button } from '@/shared/ui/button'
</script>

<template>
  <Button>Salvar</Button>
</template>
```

## Adicionar componentes

Execute na raiz do projeto:

```sh
bun x shadcn-vue add <componente>
```

O CLI utiliza as configurações do arquivo `components.json` para adicionar os componentes nesta pasta, seguindo o estilo e os aliases do projeto.

`Skeleton` segue a primitiva shadcn-vue para placeholders e usa os tokens de tema.
A animação é desativada com `prefers-reduced-motion`. Componha as formas dentro
do componente da feature (como `DashboardSkeleton`); a região decorativa deve
ser `aria-hidden`, com uma mensagem acessível de carregamento fora dela.

`Select` usa as primitivas do Reka UI com os tokens de tema do projeto. Importe
`Select`, `SelectTrigger`, `SelectValue`, `SelectContent` e `SelectItem` de
`@/shared/ui/select`. O chamador fornece o nome acessível e seletores únicos
para o acionador, a lista teleportada e cada opção.

Priorize as variantes e tamanhos existentes antes de passar classes que alterem
a aparência de um controle. Use classes locais para composição (largura,
alinhamento, espaçamento entre elementos) e registre exceções funcionais em
[DESIGN.md](../../../DESIGN.md).

`Checkbox` usa `CheckboxRoot` e `CheckboxIndicator` do Reka UI, os tokens do tema
e o contrato acessível `role="checkbox"` / `aria-checked`. É controlado por
`v-model` e suporta teclado e estados desabilitados.
