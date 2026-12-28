<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import DetalhePacote from "./components/DetalhePacote.vue";
import FavoritosPanel from "./components/FavoritosPanel.vue";
import PacoteCard from "./components/PacoteCard.vue";
import StatePanel from "./components/StatePanel.vue";
import { useCopiar } from "./composables/useCopiar";
import { useLocalStorage } from "./composables/useLocalStorage";
import { mensagemDeErro } from "./services/http";
import { buscarDetalhe, buscarPacotes } from "./services/hexApi";
import type { Favorito, OrdenacaoHex, Pacote } from "./types/pacote";
import { ORDENS, alternarFavorito, filtrarPacotes, formatarCompacto, licencasDisponiveis } from "./utils/pacotes";

const POR_PAGINA = 100;

const pacotes = ref<Pacote[]>([]);
const carregando = ref(true);
const erro = ref<string | null>(null);

const busca = ref("");
const buscaAplicada = ref("");
const ordem = ref<OrdenacaoHex>("downloads");
const pagina = ref(1);
const licenca = ref("todas");
const refinar = ref("");

const selecionadoNome = ref<string | null>(null);
const detalheRemoto = ref<Pacote | null>(null);
const carregandoDetalhe = ref(false);

const favoritos = useLocalStorage<Favorito[]>("hexpm-packages:favoritos", []);
const nomesFavoritos = computed(() => new Set(favoritos.value.map((f) => f.nome)));
const { copiado, copiar } = useCopiar();

let controlador: AbortController | null = null;
let temporizador: ReturnType<typeof setTimeout> | undefined;

async function carregar() {
  controlador?.abort();
  controlador = new AbortController();
  const signal = controlador.signal;
  carregando.value = true;
  erro.value = null;
  try {
    pacotes.value = await buscarPacotes({ busca: buscaAplicada.value, ordem: ordem.value, pagina: pagina.value }, signal);
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") return;
    erro.value = mensagemDeErro(err);
    pacotes.value = [];
  } finally {
    if (!signal.aborted) carregando.value = false;
  }
}

onMounted(carregar);

watch(busca, (valor) => {
  clearTimeout(temporizador);
  temporizador = setTimeout(() => {
    if (valor.trim() === buscaAplicada.value) return;
    buscaAplicada.value = valor.trim();
    if (pagina.value !== 1) pagina.value = 1;
    else carregar();
  }, 400);
});

watch(ordem, () => {
  if (pagina.value !== 1) pagina.value = 1;
  else carregar();
});

watch(pagina, carregar);

const licencas = computed(() => licencasDisponiveis(pacotes.value));
const visiveis = computed(() => filtrarPacotes(pacotes.value, { licenca: licenca.value, texto: refinar.value }));
const selecionado = computed(() => {
  if (!selecionadoNome.value) return null;
  if (detalheRemoto.value?.nome === selecionadoNome.value) return detalheRemoto.value;
  return (
    pacotes.value.find((p) => p.nome === selecionadoNome.value) ??
    null
  );
});
const downloadsPagina = computed(() => visiveis.value.reduce((s, p) => s + p.downloadsTotal, 0));
const temProxima = computed(() => pacotes.value.length >= POR_PAGINA);

async function abrir(nome: string) {
  selecionadoNome.value = nome;
  detalheRemoto.value = null;
  carregandoDetalhe.value = true;
  try {
    const d = await buscarDetalhe(nome);
    if (selecionadoNome.value === nome) detalheRemoto.value = d;
  } catch {
    // mantém os dados da listagem
  } finally {
    if (selecionadoNome.value === nome) carregandoDetalhe.value = false;
  }
}

function alternarFav(p: Pacote) {
  favoritos.value = alternarFavorito(favoritos.value, p);
}

function removerFav(nome: string) {
  favoritos.value = favoritos.value.filter((f) => f.nome !== nome);
}

function copiarPacote(p: Pacote) {
  copiar(p.snippetMix, p.nome);
}

function limparFiltros() {
  clearTimeout(temporizador);
  busca.value = "";
  buscaAplicada.value = "";
  licenca.value = "todas";
  refinar.value = "";
  ordem.value = "downloads";
  if (pagina.value !== 1) pagina.value = 1;
  else carregar();
}

function irPara(p: number) {
  pagina.value = Math.max(1, p);
  window.scrollTo?.({ top: 0, behavior: "smooth" });
}
</script>

<template>
  <div class="app">
    <header class="hero">
      <div class="hero-texto">
        <p class="eyebrow">💜 Elixir · Erlang · Hex.pm</p>
        <h1>Hex.pm Packages</h1>
        <p class="subtitulo">
          Explore pacotes Elixir e Erlang publicados no Hex.pm. Busque, ordene por downloads ou atualização, copie o
          snippet do <code>mix.exs</code> e guarde seus favoritos.
        </p>
        <form class="busca-grande" role="search" @submit.prevent>
          <label class="sr-only" for="busca">Buscar pacotes no Hex.pm</label>
          <input id="busca" v-model="busca" type="search" placeholder="Buscar pacotes: phoenix, ecto, jason…" autocomplete="off" />
        </form>
      </div>
      <dl class="hero-stats" aria-label="Resumo">
        <div><dt>Exibidos</dt><dd data-test="stat-exibidos">{{ visiveis.length }}</dd></div>
        <div><dt>Downloads</dt><dd data-test="stat-downloads">{{ formatarCompacto(downloadsPagina) }}</dd></div>
        <div><dt>Favoritos</dt><dd data-test="stat-favoritos">{{ favoritos.length }}</dd></div>
      </dl>
    </header>

    <section class="filtros" aria-label="Filtros">
      <label>
        <span>Ordenar por</span>
        <select v-model="ordem" aria-label="Ordenar pacotes">
          <option v-for="o in ORDENS" :key="o.valor" :value="o.valor">{{ o.nome }}</option>
        </select>
      </label>
      <label>
        <span>Licença</span>
        <select v-model="licenca" aria-label="Filtrar por licença">
          <option value="todas">Todas</option>
          <option v-for="l in licencas" :key="l" :value="l">{{ l }}</option>
        </select>
      </label>
      <label class="refinar">
        <span>Refinar nesta página</span>
        <input v-model="refinar" type="search" placeholder="Filtrar por nome ou descrição" aria-label="Refinar resultados" />
      </label>
    </section>

    <main class="layout">
      <section class="resultados" aria-live="polite" aria-label="Pacotes">
        <StatePanel v-if="carregando" kind="loading" message="Carregando pacotes do Hex.pm…" />
        <StatePanel v-else-if="erro" kind="error" :message="erro" @retry="carregar" />
        <StatePanel
          v-else-if="!visiveis.length"
          kind="empty"
          :message="buscaAplicada ? 'Nenhum pacote encontrado para “' + buscaAplicada + '” com esses filtros.' : 'Nenhum pacote corresponde aos filtros escolhidos.'"
          @retry="limparFiltros"
        />
        <template v-else>
          <div class="lista">
            <PacoteCard
              v-for="p in visiveis"
              :key="p.nome"
              :pacote="p"
              :favorito="nomesFavoritos.has(p.nome)"
              :selecionado="p.nome === selecionadoNome"
              :copiado="copiado === p.nome"
              @abrir="abrir"
              @favorito="alternarFav"
              @copiar="copiarPacote"
            />
          </div>
          <nav class="paginacao" aria-label="Paginação">
            <button type="button" class="btn" :disabled="pagina <= 1" @click="irPara(pagina - 1)">← Anterior</button>
            <span>Página {{ pagina }}</span>
            <button type="button" class="btn" :disabled="!temProxima" @click="irPara(pagina + 1)">Próxima →</button>
          </nav>
        </template>
      </section>

      <aside class="lateral">
        <DetalhePacote
          :pacote="selecionado"
          :favorito="selecionado ? nomesFavoritos.has(selecionado.nome) : false"
          :copiado="!!selecionado && copiado === selecionado.nome"
          :carregando-detalhe="carregandoDetalhe"
          @fechar="selecionadoNome = null"
          @favorito="alternarFav"
          @copiar="copiarPacote"
        />
        <FavoritosPanel
          :favoritos="favoritos"
          :copiado="copiado === 'bloco-deps'"
          @remover="removerFav"
          @limpar="favoritos = []"
          @copiar="copiar($event, 'bloco-deps')"
          @abrir="abrir"
        />
      </aside>
    </main>

    <footer class="rodape">
      Dados da <a href="https://hex.pm" target="_blank" rel="noopener noreferrer">API pública do Hex.pm</a>. Elixir e Erlang são marcas de seus respectivos donos.
    </footer>
  </div>
</template>
