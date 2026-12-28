<script setup lang="ts">
import type { Pacote } from "../types/pacote";
import { corDoNome, formatarCompacto, formatarData } from "../utils/pacotes";

defineProps<{
  pacote: Pacote;
  favorito: boolean;
  selecionado: boolean;
  copiado: boolean;
}>();

const emit = defineEmits<{ abrir: [nome: string]; favorito: [pacote: Pacote]; copiar: [pacote: Pacote] }>();
</script>

<template>
  <article class="pacote" :class="{ selecionado, favorito }">
    <button type="button" class="pacote-corpo" :aria-label="'Ver detalhes de ' + pacote.nome" @click="emit('abrir', pacote.nome)">
      <span class="hex" :style="{ background: corDoNome(pacote.nome) }" aria-hidden="true">{{ pacote.nome.slice(0, 2) }}</span>
      <span class="pacote-info">
        <span class="pacote-topo">
          <span class="pacote-nome">{{ pacote.nome }}</span>
          <span class="versao">v{{ pacote.versao }}</span>
        </span>
        <span class="pacote-desc">{{ pacote.descricao || "Sem descrição." }}</span>
        <span class="pacote-meta">
          <span title="Downloads totais">⬇ {{ formatarCompacto(pacote.downloadsTotal) }}</span>
          <span title="Downloads na última semana">7d: {{ formatarCompacto(pacote.downloadsSemana) }}</span>
          <span v-if="pacote.licencas.length" class="licenca">{{ pacote.licencas.join(", ") }}</span>
          <span class="data">{{ formatarData(pacote.atualizadoEm) }}</span>
        </span>
      </span>
    </button>
    <div class="pacote-acoes">
      <code class="snippet-mini">{{ pacote.snippetMix }}</code>
      <button
        type="button"
        class="btn btn-sm"
        :aria-label="'Copiar snippet mix.exs de ' + pacote.nome"
        @click="emit('copiar', pacote)"
      >
        {{ copiado ? "✓ Copiado" : "Copiar" }}
      </button>
      <button
        type="button"
        class="btn-fav"
        :class="{ ativo: favorito }"
        :aria-pressed="favorito"
        :aria-label="(favorito ? 'Remover ' : 'Adicionar ') + pacote.nome + (favorito ? ' dos favoritos' : ' aos favoritos')"
        @click="emit('favorito', pacote)"
      >
        {{ favorito ? "★" : "☆" }}
      </button>
    </div>
  </article>
</template>
