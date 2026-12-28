<script setup lang="ts">
import type { Pacote } from "../types/pacote";
import { corDoNome, formatarData, formatarNumero } from "../utils/pacotes";

defineProps<{
  pacote: Pacote | null;
  favorito: boolean;
  copiado: boolean;
  carregandoDetalhe: boolean;
}>();

const emit = defineEmits<{ fechar: []; favorito: [pacote: Pacote]; copiar: [pacote: Pacote] }>();
</script>

<template>
  <section class="painel detalhe" aria-labelledby="detalhe-titulo">
    <template v-if="pacote">
      <div class="painel-topo">
        <h2 id="detalhe-titulo">Detalhes do pacote</h2>
        <button type="button" class="btn-icone" aria-label="Fechar detalhes" @click="emit('fechar')">✕</button>
      </div>
      <div class="detalhe-cabecalho">
        <span class="hex hex-grande" :style="{ background: corDoNome(pacote.nome) }" aria-hidden="true">{{ pacote.nome.slice(0, 2) }}</span>
        <div>
          <h3>{{ pacote.nome }}</h3>
          <p class="detalhe-desc">{{ pacote.descricao || "Sem descrição." }}</p>
        </div>
      </div>
      <p v-if="carregandoDetalhe" class="vazio-inline" role="status">Atualizando dados do pacote…</p>
      <dl class="detalhe-dados">
        <div><dt>Versão estável</dt><dd>{{ pacote.versaoEstavel ?? "—" }}</dd></div>
        <div><dt>Versões publicadas</dt><dd>{{ formatarNumero(pacote.totalVersoes) }}</dd></div>
        <div><dt>Downloads totais</dt><dd>{{ formatarNumero(pacote.downloadsTotal) }}</dd></div>
        <div><dt>Últimos 7 dias</dt><dd>{{ formatarNumero(pacote.downloadsSemana) }}</dd></div>
        <div><dt>Licença</dt><dd>{{ pacote.licencas.join(", ") || "—" }}</dd></div>
        <div><dt>Atualizado</dt><dd>{{ formatarData(pacote.atualizadoEm) }}</dd></div>
      </dl>
      <p v-if="pacote.aposentadas" class="aviso">⚠ {{ pacote.aposentadas }} versão(ões) aposentada(s).</p>
      <h4>Dependência no <code>mix.exs</code></h4>
      <div class="snippet">
        <pre><code>{{ pacote.snippetMix }}</code></pre>
        <button type="button" class="btn btn-sm btn-primary" :aria-label="'Copiar dependência de ' + pacote.nome" @click="emit('copiar', pacote)">
          {{ copiado ? "✓ Copiado" : "Copiar" }}
        </button>
      </div>
      <div class="detalhe-acoes">
        <button type="button" class="btn" :class="favorito ? 'btn-ativo' : 'btn-primary'" @click="emit('favorito', pacote)">
          {{ favorito ? "★ Nos favoritos" : "☆ Favoritar" }}
        </button>
        <a class="btn btn-ghost" :href="pacote.linkHex" target="_blank" rel="noopener noreferrer">Hex.pm ↗</a>
        <a v-if="pacote.linkDocs" class="btn btn-ghost" :href="pacote.linkDocs" target="_blank" rel="noopener noreferrer">HexDocs ↗</a>
        <a v-if="pacote.linkRepositorio" class="btn btn-ghost" :href="pacote.linkRepositorio" target="_blank" rel="noopener noreferrer">Repositório ↗</a>
      </div>
    </template>
    <template v-else>
      <h2 id="detalhe-titulo">Detalhes do pacote</h2>
      <p class="vazio-inline">Selecione um pacote para ver downloads, licença, versões e o snippet do <code>mix.exs</code>.</p>
    </template>
  </section>
</template>
