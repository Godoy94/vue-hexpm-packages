import { vi } from "vitest";
import type { PacoteApi } from "../types/pacote";

function pacote(
  name: string,
  descricao: string,
  total: number,
  semana: number,
  versao: string,
  licencas: string[],
  extra: Partial<PacoteApi> = {},
): PacoteApi {
  return {
    name,
    meta: { description: descricao, licenses: licencas, links: { GitHub: "https://github.com/exemplo/" + name } },
    downloads: { all: total, week: semana, recent: semana * 10, day: Math.round(semana / 7) },
    releases: [{ version: versao }, { version: "0.0.1" }],
    latest_version: versao,
    latest_stable_version: versao,
    inserted_at: "2017-12-22T09:32:40.615828Z",
    updated_at: "2026-05-05T14:34:54.953586Z",
    html_url: "https://hex.pm/packages/" + name,
    docs_html_url: "https://" + name + ".hexdocs.pm/",
    configs: { "mix.exs": "{:" + name + ', "~> ' + versao.split(".").slice(0, 2).join(".") + '"}' },
    retirements: {},
    ...extra,
  };
}

export const POPULARES: PacoteApi[] = [
  pacote("jason", "A blazing fast JSON parser and generator in pure Elixir.", 223349265, 936216, "1.4.5", ["Apache-2.0"]),
  pacote("certifi", "Mozilla's CA certificate bundle for Erlang.", 182118927, 800000, "2.15.0", ["BSD-3-Clause"]),
  pacote("telemetry", "Dynamic dispatching library for metrics and instrumentations.", 174445181, 900000, "1.3.0", ["Apache-2.0"]),
  pacote("phoenix", "Productive. Reliable. Fast. A productive web framework.", 164457021, 724062, "1.8.19", ["MIT"]),
  pacote("ecto", "A toolkit for data mapping and language integrated query for Elixir.", 150000000, 700000, "3.13.2", ["Apache-2.0"]),
];

export const BUSCA_PHOENIX: PacoteApi[] = [
  POPULARES[3],
  pacote("phoenix_pubsub", "Distributed PubSub and Presence platform.", 146327125, 600000, "2.1.3", ["MIT"]),
  pacote("phoenix_html", "Phoenix.HTML functions for working with HTML strings.", 96632078, 500000, "4.2.1", ["MIT"]),
];

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

export function mockHex(opts: { falhar?: boolean; status?: number; vazio?: boolean; falharDetalhe?: boolean } = {}) {
  return vi.fn(async (input: RequestInfo | URL) => {
    if (opts.falhar) throw new TypeError("Failed to fetch");
    if (opts.status) return jsonResponse({ message: "erro" }, opts.status);
    const url = new URL(String(input));
    const detalhe = url.pathname.match(/\/api\/packages\/([^/]+)$/);
    if (detalhe) {
      if (opts.falharDetalhe) return jsonResponse({}, 500);
      const nome = decodeURIComponent(detalhe[1]);
      const achado = [...POPULARES, ...BUSCA_PHOENIX].find((p) => p.name === nome);
      return achado ? jsonResponse({ ...achado, releases: Array.from({ length: 12 }, (_, i) => ({ version: "1.0." + i })) }) : jsonResponse({}, 404);
    }
    if (opts.vazio) return jsonResponse([]);
    const termo = url.searchParams.get("search");
    if (termo) {
      if (termo.includes("zzz")) return jsonResponse([]);
      return jsonResponse(BUSCA_PHOENIX.filter((p) => p.name.includes(termo) || termo.includes("phoenix")));
    }
    if (url.searchParams.get("page") === "2") return jsonResponse([POPULARES[1]]);
    return jsonResponse(POPULARES);
  });
}
