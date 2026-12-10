# Estado: ref, Pinia ou Pinia Colada?

| Necessidade                                 | Recurso            | Exemplo                                         |
| ------------------------------------------- | ------------------ | ----------------------------------------------- |
| Estado de uma tela/componente               | `ref` e `computed` | Busca e página de candidatos na Demo.           |
| Estado de cliente compartilhado entre telas | Pinia              | Um rascunho de pedido ou seleção compartilhada. |
| Resposta de API e cache remoto              | Pinia Colada       | `useQuery` em `BusinessHomeView.vue`.           |

Pinia é instalada em `src/main.ts`. `counter.ts` é um exemplo opcional e não é usado pelas telas da base. Para experimentá-lo em um componente:

```vue
<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useCounterStore } from '@/shared/stores/counter'

const counter = useCounterStore()
const { count, doubleCount } = storeToRefs(counter)
</script>

<template>
  <output>{{ count }} / {{ doubleCount }}</output>
  <button type="button" @click="counter.increment()">+1</button>
</template>
```

Este trecho demonstra reatividade. Em uma tela do produto, use o Button de `shared/ui`, textos traduzidos e um seletor único registrado em TAGS.md. `storeToRefs` preserva a reatividade ao extrair propriedades; ações podem ser chamadas pela store.

Uma store exclusiva fica em `features/<Feature>/stores/`. Use `shared/stores` apenas para estado comum. Pinia não persiste dados automaticamente: ao recarregar, o contador volta ao valor inicial. Tema e idioma possuem persistência própria no localStorage; não há um plugin genérico de persistência nesta base.
