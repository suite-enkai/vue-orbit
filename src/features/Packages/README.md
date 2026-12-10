# Pacotes da base

Acesse `/#/packages` pelo menu Pacotes. A página descreve todas as dependências
e ferramentas diretas de `package.json`, agrupadas por responsabilidade.
Cada texto explica o que o pacote oferece e como participa desta aplicação.

- `router/index.ts`: rota carregada sob demanda e título traduzido.
- `data/packages.ts`: nomes reais dos pacotes, chaves de tradução e grupos estáveis.
- `views/PackagesHomeView.vue`: grupos expansíveis por mouse, Enter ou Espaço, com o primeiro aberto.
- Textos: namespace `packages` em `shared/plugins/i18n/{pt-BR,en-US,es-ES}.json`.

Ao adicionar ou remover uma dependência, atualize o catálogo e os três idiomas.
O teste compara os nomes com o manifesto, impedindo omissões e duplicações.
Os seletores usam o ID público do grupo e `testKey` do nome público do pacote;
o registro está em TAGS.md. A chamada promocional do rodapé continua exclusiva da Home.
