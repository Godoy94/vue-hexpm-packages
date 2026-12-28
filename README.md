# Hex.pm Packages

Explorador de pacotes **Elixir** e **Erlang** publicados no **Hex.pm**, construído com **Vue 3.5.48** (`<script setup lang="ts">`, Composition API + composables) e **TypeScript**, consumindo a **API pública do Hex.pm** (CORS liberado, sem chave).

![Captura de tela do Hex.pm Packages](docs/screenshot.png)

## Funcionalidades

- **Listagem dos pacotes mais baixados**, com versão estável, descrição, downloads totais e semanais, licença e data de atualização.
- **Busca** por nome ou descrição com debounce.
- **Ordenação** por downloads totais, downloads recentes, atualização recente ou nome (A–Z).
- **Filtro por licença** e **refinamento local** por texto na página atual.
- **Paginação** de 100 pacotes por página.
- **Snippet `mix.exs` copiável** em cada pacote (usa a configuração oficial informada pelo Hex.pm).
- **Detalhes do pacote**: versão estável, quantidade de versões publicadas, downloads, licença, versões aposentadas e links para Hex.pm, HexDocs e repositório.
- **Favoritos** salvos no `localStorage`, com geração e cópia do bloco `deps` do `mix.exs` com todos os favoritos.
- Estados de **carregamento, erro com nova tentativa e vazio**.
- Layout responsivo e interface em português (pt-BR).

## API utilizada

- `GET https://hex.pm/api/packages?sort=downloads&page=1`
- `GET https://hex.pm/api/packages?search={termo}&sort=downloads`
- `GET https://hex.pm/api/packages/{nome}`

## Stack

- **Vue 3.5.48** (Composition API + `<script setup lang="ts">` + composables)
- **TypeScript 6** (modo estrito + `vue-tsc`)
- **Vite 8** + `@vitejs/plugin-vue`
- **Vitest 5** + `@vue/test-utils` + jsdom (testes com `fetch` mockado, sem rede)
- **ESLint 10** + `eslint-plugin-vue` + `typescript-eslint`
- **GitHub Actions** (CI em Node 22: lint, testes e build)

## Estrutura de pastas

```text
src/
├── components/ (DetalhePacote, FavoritosPanel, PacoteCard, StatePanel)
├── composables/ (useLocalStorage, useCopiar)
├── services/ (hexApi, http)
├── types/ (pacote)
├── utils/ (pacotes: mapeamento, snippets mix.exs, filtros, formatação)
├── test/ (fixtures)
├── App.vue
├── main.ts
└── style.css
```

## Como rodar

```bash
npm install
npm run dev      # servidor de desenvolvimento
npm run lint     # ESLint
npm test         # testes unitários e de componente
npm run build    # checagem de tipos + build de produção
npm run preview  # pré-visualiza o build
```

Nenhuma chave de API é necessária.
