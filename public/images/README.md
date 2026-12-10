# Imagens da demonstração

Os 15 arquivos JPEG usados pelos catálogos ficam neste diretório:

- `games/`: dez capas/banners da Steam, identificados pelo app ID público.
- `cinema/`: cinco cartazes do TMDB, identificados pela chave do filme.

Os mesmos arquivos são reutilizados em banners, listas e detalhes.
`sources.json` registra o endereço original de cada imagem. A interface usa
somente caminhos locais; esses endereços de origem não são carregados em runtime.
