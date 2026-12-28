import type { Favorito, OrdenacaoHex, Pacote, PacoteApi } from "../types/pacote";

export const ORDENS: { valor: OrdenacaoHex; nome: string }[] = [
  { valor: "downloads", nome: "Mais baixados (total)" },
  { valor: "recent_downloads", nome: "Mais baixados recentemente" },
  { valor: "updated_at", nome: "Atualizados recentemente" },
  { valor: "name", nome: "Nome (A–Z)" },
];

export function snippetMix(nome: string, versao: string | null, config?: string | null): string {
  if (config && config.trim()) return config.trim();
  const partes = (versao ?? "").split(".");
  const requisito = partes.length >= 2 && partes[0] && partes[1] ? `~> ${partes[0]}.${partes[1]}` : ">= 0.0.0";
  return `{:${nome}, "${requisito}"}`;
}

export function mapearPacote(p: PacoteApi): Pacote {
  const versao = p.latest_stable_version ?? p.latest_version ?? p.releases?.[0]?.version ?? "0.0.0";
  const links = p.meta?.links ?? {};
  const repositorio = Object.entries(links).find(([k]) => /github|gitlab|git/i.test(k))?.[1] ?? null;
  return {
    nome: p.name,
    descricao: (p.meta?.description ?? "").trim(),
    licencas: Array.isArray(p.meta?.licenses) ? p.meta.licenses.filter((l) => typeof l === "string") : [],
    downloadsTotal: p.downloads?.all ?? 0,
    downloadsSemana: p.downloads?.week ?? 0,
    downloadsRecentes: p.downloads?.recent ?? 0,
    versao,
    versaoEstavel: p.latest_stable_version ?? null,
    totalVersoes: Array.isArray(p.releases) ? p.releases.length : 0,
    criadoEm: p.inserted_at ?? null,
    atualizadoEm: p.updated_at ?? null,
    linkHex: p.html_url ?? `https://hex.pm/packages/${p.name}`,
    linkDocs: p.docs_html_url ?? null,
    linkRepositorio: repositorio,
    snippetMix: snippetMix(p.name, versao, p.configs?.["mix.exs"]),
    aposentadas: p.retirements ? Object.keys(p.retirements).length : 0,
  };
}

const numero = new Intl.NumberFormat("pt-BR");
const compacto = new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 });

export function formatarNumero(n: number): string {
  return numero.format(n);
}

export function formatarCompacto(n: number): string {
  return compacto.format(n);
}

export function formatarData(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

export function licencasDisponiveis(pacotes: Pacote[]): string[] {
  const set = new Set<string>();
  for (const p of pacotes) for (const l of p.licencas) set.add(l);
  return [...set].sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export interface FiltrosLocais {
  licenca: string;
  texto: string;
}

/** Filtro local por licença e por texto no nome/descrição (útil para refinar a página atual). */
export function filtrarPacotes(pacotes: Pacote[], f: FiltrosLocais): Pacote[] {
  const termo = f.texto.trim().toLowerCase();
  return pacotes.filter((p) => {
    if (f.licenca !== "todas" && !p.licencas.includes(f.licenca)) return false;
    if (termo && !(p.nome.toLowerCase().includes(termo) || p.descricao.toLowerCase().includes(termo))) return false;
    return true;
  });
}

export function alternarFavorito(lista: Favorito[], p: Pacote): Favorito[] {
  if (lista.some((f) => f.nome === p.nome)) return lista.filter((f) => f.nome !== p.nome);
  return [...lista, { nome: p.nome, versao: p.versao, descricao: p.descricao }];
}

/** Bloco deps do mix.exs com todos os favoritos. */
export function blocoDeps(favoritos: Favorito[]): string {
  if (!favoritos.length) return "";
  const linhas = favoritos.map((f) => "      " + snippetMix(f.nome, f.versao));
  return ["defp deps do", "  [", linhas.join(",\n"), "  ]", "end"].join("\n");
}

export function depsMix(pacote: Pacote): string {
  return pacote.snippetMix;
}

export function corDoNome(nome: string): string {
  let h = 0;
  for (const c of nome) h = (h * 31 + c.charCodeAt(0)) % 360;
  return `hsl(${(h + 250) % 360} 55% 42%)`;
}
