# Helpers compartilhados

Helpers são funções sem interface visual. Use composables quando precisar de estado reativo e ciclo de vida do Vue.

- `registerFeatures.ts` percorre o registro **explícito** de `src/features/index.ts` e chama `router` de cada feature. Não descobre pastas automaticamente. Para adicionar uma funcionalidade, crie seu registro e inclua-o no índice; veja o [tutorial](../../features/README.md).
- `testKey.ts` codifica cada unidade UTF-16 de um identificador público em quatro dígitos hexadecimais. Por exemplo, `testKey('p1')` resulta em `00700031`. A codificação evita colisões de IDs que contêm pontuação ou Unicode, sem depender de nomes traduzidos ou posições da lista.

Use `testKey` apenas com identificadores públicos estáveis e únicos na coleção. Não passe nomes de pessoas, e-mails, segredos ou caminhos privados. Para componentes repetidos, combine a chave com um escopo semântico por instância. Registre o padrão em [TAGS.md](../../../TAGS.md).
