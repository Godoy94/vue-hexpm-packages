import type { PacoteApi, ParametrosPacotes, Pacote } from "../types/pacote";
import { mapearPacote } from "../utils/pacotes";
import { ApiError, fetchJson } from "./http";

export const HEX_BASE = "https://hex.pm/api/packages";

export function urlPacotes(p: ParametrosPacotes): string {
  const params = new URLSearchParams();
  const termo = p.busca.trim();
  if (termo) params.set("search", termo);
  params.set("sort", p.ordem);
  params.set("page", String(Math.max(1, p.pagina)));
  return `${HEX_BASE}?${params.toString()}`;
}

export async function buscarPacotes(p: ParametrosPacotes, signal?: AbortSignal): Promise<Pacote[]> {
  const data = await fetchJson(urlPacotes(p), "API do Hex.pm", signal);
  if (!Array.isArray(data)) throw new ApiError("A API do Hex.pm devolveu um formato inesperado.");
  return (data as PacoteApi[]).filter((x) => x && typeof x.name === "string").map(mapearPacote);
}

export async function buscarDetalhe(nome: string, signal?: AbortSignal): Promise<Pacote> {
  const data = await fetchJson(`${HEX_BASE}/${encodeURIComponent(nome)}`, "API do Hex.pm", signal);
  if (!data || typeof data !== "object" || typeof (data as PacoteApi).name !== "string") {
    throw new ApiError("A API do Hex.pm devolveu um formato inesperado.");
  }
  return mapearPacote(data as PacoteApi);
}
