import { afterEach, describe, expect, it, vi } from "vitest";
import { jsonResponse, mockHex } from "../test/fixtures";
import { buscarDetalhe, buscarPacotes, urlPacotes } from "./hexApi";

afterEach(() => vi.unstubAllGlobals());

describe("hexApi", () => {
  it("monta URL de listagem", () => {
    const url = new URL(urlPacotes({ busca: "", ordem: "downloads", pagina: 1 }));
    expect(url.origin + url.pathname).toBe("https://hex.pm/api/packages");
    expect(url.searchParams.get("sort")).toBe("downloads");
    expect(url.searchParams.has("search")).toBe(false);
  });

  it("monta URL de busca e paginação", () => {
    const url = new URL(urlPacotes({ busca: " phoenix ", ordem: "updated_at", pagina: 2 }));
    expect(url.searchParams.get("search")).toBe("phoenix");
    expect(url.searchParams.get("sort")).toBe("updated_at");
    expect(url.searchParams.get("page")).toBe("2");
  });

  it("busca e mapeia pacotes", async () => {
    vi.stubGlobal("fetch", mockHex());
    const r = await buscarPacotes({ busca: "", ordem: "downloads", pagina: 1 });
    expect(r).toHaveLength(5);
    expect(r[3].nome).toBe("phoenix");
  });

  it("busca detalhe do pacote", async () => {
    vi.stubGlobal("fetch", mockHex());
    const d = await buscarDetalhe("jason");
    expect(d.totalVersoes).toBe(12);
  });

  it("trata falha de rede e erro HTTP", async () => {
    vi.stubGlobal("fetch", mockHex({ falhar: true }));
    await expect(buscarPacotes({ busca: "", ordem: "downloads", pagina: 1 })).rejects.toThrow("Não foi possível conectar");
    vi.stubGlobal("fetch", mockHex({ status: 429 }));
    await expect(buscarPacotes({ busca: "", ordem: "downloads", pagina: 1 })).rejects.toThrow("erro 429");
  });

  it("trata formato inesperado", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({})));
    await expect(buscarPacotes({ busca: "", ordem: "downloads", pagina: 1 })).rejects.toThrow("formato inesperado");
    await expect(buscarDetalhe("x")).rejects.toThrow("formato inesperado");
  });
});
