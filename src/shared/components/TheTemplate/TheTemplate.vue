<template>
  <div class="flex flex-col gap-3">
    <header
      v-if="$slots.breadcrumb || $slots.titulo || $slots.acoes"
      class="flex flex-col gap-3 px-2"
    >
      <div class="flex flex-col md:flex-row flex-wrap gap-3">
        <div class="flex-none flex flex-col gap-3">
          <slot name="breadcrumb" />
          <slot name="titulo" />
        </div>
        <div class="flex-1 self-center">
          <slot name="acoes" />
        </div>
      </div>
    </header>
    <div>
      <slot name="pagina" />
    </div>
  </div>
</template>
