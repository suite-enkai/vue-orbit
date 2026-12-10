# Cinema

Feature composta na aba Cinema da Demo pelo export público `CinemaFeature` de `index.ts`. O catálogo, horários, ocupação e preços em BRL ficam em `data/catalog.ts`. O mapa de assentos pertence a `components/CinemaSeatMap.vue`.

Pesquisa e favoritos filtram o catálogo. Filme ou horário novo limpa os assentos e a confirmação; combos são mantidos. Alterar assentos ou combos invalida a confirmação. Reservar exige ao menos um assento e não executa pagamentos. O estado é local e reinicia ao sair da aba.

Cartazes e imagens promocionais ficam em `public/images/cinema`, com origens registradas em `public/images/sources.json`. A interface não depende de imagens remotas nem abre páginas de trailer. O funcionamento local não depende de uma API de filmes.

Seletores registrados em `TAGS.md`; casos e limites da validação em `e2e/cinema/cinema-001/case.md`.
