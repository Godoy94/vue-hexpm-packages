import { ref } from "vue";

/** Copia texto para a área de transferência, com fallback para navegadores sem Clipboard API. */
export async function copiarTexto(texto: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(texto);
      return true;
    }
  } catch {
    // tenta o fallback abaixo
  }
  try {
    const area = document.createElement("textarea");
    area.value = texto;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export function useCopiar(tempoMs = 1800) {
  const copiado = ref<string | null>(null);
  let timer: ReturnType<typeof setTimeout> | undefined;

  async function copiar(texto: string, chave = texto): Promise<boolean> {
    const ok = await copiarTexto(texto);
    if (ok) {
      copiado.value = chave;
      clearTimeout(timer);
      timer = setTimeout(() => {
        copiado.value = null;
      }, tempoMs);
    }
    return ok;
  }

  return { copiado, copiar };
}
