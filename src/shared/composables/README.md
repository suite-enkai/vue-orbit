# Composables, HTTP e consultas

Composables encapsulam lógica reativa da Composition API. Se a lógica só pertence a uma feature, coloque-a em `features/<Feature>/composables`; use esta pasta para responsabilidades compartilhadas.

## Serviço: transporte e contrato

`useFetch` é uma instância de `createFetch` do VueUse configurada com `VITE_API_URL` e `Accept: application/json`. O serviço aguarda a chamada, propaga falhas e valida os dados. Exemplo dentro de Products, após criar o schema do [tutorial](../../features/README.md):

```ts
import { useFetch } from '@/shared/composables/useFetch'
import { ProductsSchema } from '../schemas/product'

export async function fetchProducts() {
  const { data, error } = await useFetch('/products').get().json<unknown>()
  if (error.value) throw error.value
  return ProductsSchema.parse(data.value)
}
```

`VITE_API_URL=/api` resulta em `GET /api/products`. `.json<T>()` não valida o payload; use Zod para dados externos. O cliente normaliza mensagens de erro HTTP, mas a view deve apresentar uma mensagem traduzida adequada ao usuário.

## View: cache e estados

Pinia Colada já está instalada em `main.ts`. Use a consulta na view ou em um composable da feature:

```ts
import { useQuery } from '@pinia/colada'
import { fetchProducts } from '../services/products'

const { data, error, isPending, refetch } = useQuery({
  key: ['products', 'list'],
  query: fetchProducts,
})
```

Renderize primeira carga, erro com nova tentativa, resposta vazia e sucesso, como no tutorial. `refetch()` executa novamente a consulta. Inclua filtros e IDs na chave quando alterarem a resposta; use uma função para ler valores reativos. Não duplique o cache remoto em uma store Pinia.

## Quando precisar controlar uma requisição diretamente

Para uma operação pontual que não usa cache, o cliente também oferece controle reativo:

```ts
import { useFetch } from '@/shared/composables/useFetch'

const { data, error, isFetching, execute, abort } = useFetch('/products', {
  immediate: false,
})
  .get()
  .json<unknown>()

await execute()
```

`isFetching` indica a requisição em andamento e `abort()` a cancela. O exemplo não faz validação de contrato; valide `data.value` antes de usá-lo. Para consultas do produto, prefira o padrão serviço + Colada acima. Não prometa cancelamento ou proteção de respostas obsoletas sem conectar e testar esse comportamento no fluxo.

Referências reais: `features/Business/services/demo.ts`, `features/Business/views/BusinessHomeView.vue`, `features/Business/composables/useDashboard.ts` e seus testes próximos ao código.

## Animações com Motion para Vue

A dependência `motion-v` já está instalada. Em outro projeto, use
`vp add motion-v`. Não é necessário registrar um plugin Vue: importe `motion`
nos componentes. A configuração global está em `shared/App.vue`:

```vue
<MotionConfig reduced-motion="user" :transition="{ duration: 0.24, ease: 'easeOut' }">
  <!-- aplicação -->
</MotionConfig>
```

`useAppMotion` acrescenta a política da base à preferência do sistema: quando
movimento reduzido está ativo, também elimina o fade, a duração e os gestos dos
padrões compartilhados. A preferência é reativa; não force animações para
contornar essa escolha. MotionConfig por si só reduz transforms/layout; a
política local é mais restrita para os efeitos usados aqui.

### Uso em uma feature

```vue
<script setup lang="ts">
import { motion } from 'motion-v'
import { useAppMotion } from '@/shared/composables/useAppMotion'

const { entrance, interaction } = useAppMotion()
</script>

<template>
  <motion.section v-bind="entrance" aria-labelledby="products-title">
    <h1 id="products-title">Produtos</h1>
    <motion.div v-bind="interaction">
      <!-- card ou chamada; controles mantêm os elementos semânticos originais -->
    </motion.div>
  </motion.section>
</template>
```

`entrance` faz uma entrada de 8 px e opacidade em 240 ms. `interaction` oferece
um deslocamento de 3 px no hover e escala 0,99 na pressão, em 180 ms. Ambos
expõem props computadas: use `v-bind` para receber alterações da preferência.
Não vincule a key a filtros, traduções ou valores que mudam frequentemente:
isso remontaria conteúdo e poderia perder foco ou repetir animações.

### Onde a base aplica movimento

- Páginas Início, Sobre, Pacotes e Manutenção: entrada breve, sem saída bloqueante. A Demo revela cada bloco conforme a rolagem.
- Navegação: indicador compartilhado acompanha a rota exatamente ativa. Links,
  Tab, Enter e aria-current continuam nativos. Com movimento reduzido, o
  indicador muda imediatamente, sem animação de layout.
- Home: resposta dos cards de arquitetura ao hover; chamada do rodapé responde
  ao hover/press sem deslocar o layout ao redor.
- Demo: dados aparecem por bloco após os skeletons, sem fade adicional no painel inteiro. Filtros e novas respostas não remontam
  o painel para reproduzir uma entrada desnecessária.

Não adicione AnimatePresence às rotas para aguardar uma saída: a nova tela
precisa estar montada para restaurar a rolagem. Evite animar alturas de tabelas,
formulários, menus e áreas com foco. Os menus shadcn/Reka já têm suas transições;
não sobreponha outra animação à mesma propriedade. Use animação para orientar,
sem atrasar ações ou criar efeitos contínuos.

O exemplo também está em `features/Maintenance/data/examples.ts`. Atualize
TAGS.md ao adicionar ou mover seletores. Os E2E verificam os fluxos com e sem
movimento reduzido; teste temas, mobile, teclado e histórico ao alterar padrões.
Referências: [Motion para Vue](https://motion.dev/docs/vue),
[MotionConfig](https://motion.dev/docs/vue-motion-config) e
[useReducedMotion](https://motion.dev/docs/vue-use-reduced-motion).

### Revelação progressiva na Demo

`features/Business/components/DemoReveal.vue` usa `useInView` do Motion com `once`
e 10% da região visível. Cada bloco começa com um overlay Skeleton; quando vários
blocos entram juntos na viewport, `features/Business/composables/useDemoRevealSequence.ts`
ordena o lote pela prop `order` e escalona a revelação a partir de 300 ms em passos
de 105 ms. O conteúdo entra em 480 ms com curva fluida (`[0.22, 1, 0.36, 1]`),
expondo `v-slot="{ revealed }"` para coordenar contadores, barras do gráfico e
etapas do funil, enquanto o overlay desaparece em 240 ms. A revelação não se
repete quando o usuário volta à região.

O conteúdo fica montado para reservar a altura real e preservar entradas,
filtros e estados locais. Antes da liberação ele é `inert` e `aria-hidden`.
A região tem nome acessível e recebe foco por teclado para liberar imediatamente.
Movimento reduzido e ausência de IntersectionObserver também liberam o conteúdo
sem atraso ou dependência de rolagem. O timer é limpo ao desmontar. O atraso do
mock de API continua independente; as seções só são observadas após haver dados.

Use um `region` público único por instância e registre o padrão em TAGS.md.
Os tipos visuais de placeholder são metric, chart, table e list. Esse componente
é específico da Demo; não esconda formulários de outras features com base na
rolagem sem avaliar o acesso por teclado e leitores de tela.
