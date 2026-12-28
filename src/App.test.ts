import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App.vue";
import { mockHex } from "./test/fixtures";

async function montar() {
  const w = mount(App);
  await flushPromises();
  return w;
}

function ultimaUrl(fetchMock: ReturnType<typeof mockHex>) {
  return new URL(String(fetchMock.mock.calls.at(-1)?.[0]));
}

const writeText = vi.fn(async () => undefined);

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("fetch", mockHex());
  vi.stubGlobal("scrollTo", vi.fn());
  writeText.mockClear();
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("App Hex.pm Packages", () => {
  it("carrega os pacotes mais baixados", async () => {
    const fetchMock = mockHex();
    vi.stubGlobal("fetch", fetchMock);
    const w = await montar();
    expect(w.find("h1").text()).toBe("Hex.pm Packages");
    expect(w.findAll(".pacote")).toHaveLength(5);
    expect(w.find(".pacote-nome").text()).toBe("jason");
    expect(ultimaUrl(fetchMock).searchParams.get("sort")).toBe("downloads");
    expect(w.find(".snippet-mini").text()).toBe('{:jason, "~> 1.4"}');
  });

  it("mostra carregamento", async () => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
    const w = mount(App);
    await w.vm.$nextTick();
    expect(w.find(".state-loading").exists()).toBe(true);
  });

  it("mostra erro e tenta novamente", async () => {
    vi.stubGlobal("fetch", mockHex({ falhar: true }));
    const w = await montar();
    expect(w.find(".state-error").exists()).toBe(true);
    vi.stubGlobal("fetch", mockHex());
    await w.find(".state-error button").trigger("click");
    await flushPromises();
    expect(w.findAll(".pacote")).toHaveLength(5);
  });

  it("mostra vazio e limpa filtros", async () => {
    vi.stubGlobal("fetch", mockHex({ vazio: true }));
    const w = await montar();
    expect(w.find(".state-empty").exists()).toBe(true);
    vi.stubGlobal("fetch", mockHex());
    await w.find(".state-empty button").trigger("click");
    await flushPromises();
    expect(w.findAll(".pacote")).toHaveLength(5);
  });

  it("ordena por atualização", async () => {
    const fetchMock = mockHex();
    vi.stubGlobal("fetch", fetchMock);
    const w = await montar();
    await w.find('select[aria-label="Ordenar pacotes"]').setValue("updated_at");
    await flushPromises();
    expect(ultimaUrl(fetchMock).searchParams.get("sort")).toBe("updated_at");
  });

  it("busca com debounce", async () => {
    vi.useFakeTimers();
    const fetchMock = mockHex();
    vi.stubGlobal("fetch", fetchMock);
    const w = await montar();
    await w.find("#busca").setValue("phoenix");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(450);
    await flushPromises();
    expect(ultimaUrl(fetchMock).searchParams.get("search")).toBe("phoenix");
    expect(w.findAll(".pacote")).toHaveLength(3);
  });

  it("mostra vazio para busca sem resultados", async () => {
    vi.useFakeTimers();
    const w = await montar();
    await w.find("#busca").setValue("zzz");
    await vi.advanceTimersByTimeAsync(450);
    await flushPromises();
    expect(w.find(".state-empty").text()).toContain("zzz");
  });

  it("filtra por licença", async () => {
    const w = await montar();
    await w.find('select[aria-label="Filtrar por licença"]').setValue("Apache-2.0");
    expect(w.findAll(".pacote")).toHaveLength(3);
  });

  it("refina resultados por texto", async () => {
    const w = await montar();
    await w.find('input[aria-label="Refinar resultados"]').setValue("metrics");
    expect(w.findAll(".pacote")).toHaveLength(1);
    expect(w.find(".pacote-nome").text()).toBe("telemetry");
  });

  it("copia snippet do card", async () => {
    const w = await montar();
    await w.find('[aria-label="Copiar snippet mix.exs de jason"]').trigger("click");
    await flushPromises();
    expect(writeText).toHaveBeenCalledWith('{:jason, "~> 1.4"}');
    expect(w.find('[aria-label="Copiar snippet mix.exs de jason"]').text()).toContain("Copiado");
  });

  it("abre detalhes e carrega dados completos", async () => {
    const w = await montar();
    expect(w.find(".detalhe").text()).toContain("Selecione um pacote");
    await w.findAll(".pacote-corpo")[0].trigger("click");
    await flushPromises();
    const d = w.find(".detalhe");
    expect(d.find("h3").text()).toBe("jason");
    expect(d.text()).toContain("223.349.265");
    expect(d.text()).toContain("12");
    expect(d.find(".snippet").text()).toContain('{:jason, "~> 1.4"}');
    await w.find('[aria-label="Fechar detalhes"]').trigger("click");
    expect(w.find(".detalhe h3").exists()).toBe(false);
  });

  it("mantém dados da lista se o detalhe falhar", async () => {
    vi.stubGlobal("fetch", mockHex({ falharDetalhe: true }));
    const w = await montar();
    await w.findAll(".pacote-corpo")[3].trigger("click");
    await flushPromises();
    expect(w.find(".detalhe h3").text()).toBe("phoenix");
  });

  it("favorita e persiste", async () => {
    const w = await montar();
    await w.find('[aria-label="Adicionar jason aos favoritos"]').trigger("click");
    await w.find('[aria-label="Adicionar phoenix aos favoritos"]').trigger("click");
    expect(w.find('[data-test="stat-favoritos"]').text()).toBe("2");
    expect(JSON.parse(localStorage.getItem("hexpm-packages:favoritos") ?? "[]")).toHaveLength(2);
    expect(w.find(".bloco-deps").text()).toContain('{:jason, "~> 1.4"}');
    expect(w.find(".bloco-deps").text()).toContain('{:phoenix, "~> 1.8"}');
    await w.find('[aria-label="Remover jason dos favoritos"]').trigger("click");
    expect(w.find('[data-test="stat-favoritos"]').text()).toBe("1");
  });

  it("restaura favoritos salvos, remove pelo painel e limpa", async () => {
    localStorage.setItem(
      "hexpm-packages:favoritos",
      JSON.stringify([
        { nome: "ecto", versao: "3.13.2", descricao: "" },
        { nome: "jason", versao: "1.4.5", descricao: "" },
      ]),
    );
    const w = await montar();
    expect(w.find('[data-test="stat-favoritos"]').text()).toBe("2");
    await w.find('[aria-label="Remover ecto dos favoritos"]').trigger("click");
    expect(w.find(".favoritos-lista").text()).not.toContain("ecto");
    await w.find(".favoritos .btn-sm").trigger("click");
    expect(w.find('[data-test="stat-favoritos"]').text()).toBe("0");
  });

  it("copia bloco deps dos favoritos", async () => {
    localStorage.setItem("hexpm-packages:favoritos", JSON.stringify([{ nome: "jason", versao: "1.4.5", descricao: "" }]));
    const w = await montar();
    const botao = w.findAll(".favoritos button").find((b) => b.text().includes("Copiar bloco"))!;
    await botao.trigger("click");
    await flushPromises();
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("defp deps do"));
    expect(w.find(".favoritos").text()).toContain("Bloco copiado");
  });

  it("favorita pelo painel de detalhes", async () => {
    const w = await montar();
    await w.findAll(".pacote-corpo")[2].trigger("click");
    await flushPromises();
    await w.find(".detalhe-acoes .btn").trigger("click");
    expect(w.find(".favoritos-lista").text()).toContain("telemetry");
  });

  it("pagina resultados", async () => {
    const fetchMock = mockHex();
    vi.stubGlobal("fetch", fetchMock);
    const w = await montar();
    const botoes = w.findAll(".paginacao .btn");
    expect(botoes[0].attributes("disabled")).toBeDefined();
    expect(botoes[1].attributes("disabled")).toBeDefined();
    expect(w.find(".paginacao").text()).toContain("Página 1");
  });
});
