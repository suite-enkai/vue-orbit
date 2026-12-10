# Rotas e navegação

`index.ts` cria o roteador com histórico hash (`/#/demo`) e a rota inicial. Cada feature registra suas rotas por uma função que recebe `Router`; `shared/globals.ts` executa esse registro antes de instalar o roteador.

Para criar `/products`, siga o [tutorial de feature](../../features/README.md). Preserve nomes de rota únicos e use lazy import para carregar as telas sob demanda. O registro da rota e o link no menu são etapas distintas: o menu está em `shared/components/AppMenubar/AppMenubar.vue`, renderizado pelo cabeçalho de `shared/App.vue`.

`meta.title` recebe uma chave i18n, como `products.title`. O plugin de idioma atualiza o título da aba ao navegar ou trocar o idioma. Use `RouterLink` para navegar sem recarregar a aplicação.

Regras exclusivas, layouts e rotas filhas ficam na feature; regras realmente globais ficam aqui. Esta base não implementa autenticação ou autorização. Guards de interface não substituem validação de permissão no backend.

As novas navegações começam no topo. Ao usar Voltar/Avançar, `scrollBehavior`
restaura a posição salva pelo roteador, incluindo a região do rodapé de onde o
usuário saiu.

O `App.vue` monta a nova tela diretamente dentro de Suspense. O antigo wrapper
Transition não tinha estilos de animação e adiava a montagem, interferindo na
altura usada para restaurar a rolagem. A restauração ocorre no próximo frame,
com o conteúdo da nova rota disponível.
