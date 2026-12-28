<script setup lang="ts">
import type { Favorito } from "../types/pacote";
import { blocoDeps } from "../utils/pacotes";

defineProps<{ favoritos: Favorito[]; copiado: boolean }>();
const emit = defineEmits<{ remover: [nome: string]; limpar: []; copiar: [texto: string]; abrir: [nome: string] }>();
</script>

<template>
  <section class="painel favoritos" aria-labelledby="favoritos-titulo">
    <div class="painel-topo">
      <h2 id="favoritos-titulo">Favoritos <span class="contador">{{ favoritos.length }}</span></h2>
      <button v-if="favoritos.length" type="button" class="btn btn-ghost btn-sm" @click="emit('limpar')">Limpar</button>
    </div>
    <p v-if="!favoritos.length" class="vazio-inline">
      Nenhum favorito ainda. Toque na estrela de um pacote para guardá-lo aqui; a lista fica salva neste navegador.
    </p>
    <template v-else>
      <ul class="favoritos-lista">
        <li v-for="f in favoritos" :key="f.nome">
          <button type="button" class="link-botao" :aria-label="'Ver detalhes de ' + f.nome" @click="emit('abrir', f.nome)">{{ f.nome }}</button>
          <span class="versao">v{{ f.versao }}</span>
          <button type="button" class="btn-icone" :aria-label="'Remover ' + f.nome + ' dos favoritos'" @click="emit('remover', f.nome)">✕</button>
        </li>
      </ul>
      <h3 class="bloco-titulo">Bloco <code>deps</code> dos favoritos</h3>
      <pre class="bloco-deps"><code>{{ blocoDeps(favoritos) }}</code></pre>
      <button type="button" class="btn btn-sm btn-primary" @click="emit('copiar', blocoDeps(favoritos))">
        {{ copiado ? "✓ Bloco copiado" : "Copiar bloco deps" }}
      </button>
    </template>
  </section>
</template>
