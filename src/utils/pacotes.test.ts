import { describe, expect, it } from "vitest";
import { POPULARES } from "../test/fixtures";
import {
  alternarFavorito,
  blocoDeps,
  corDoNome,
  filtrarPacotes,
  formatarCompacto,
  formatarData,
  formatarNumero,
  licencasDisponiveis,
  mapearPacote,
  snippetMix,
} from "./pacotes";

const pacotes = POPULARES.map(mapearPacote);

describe("mapeamento", () => {
  it("mapeia campos do Hex.pm", () => {
    const p = pacotes[0];
    expect(p.nome).toBe("jason");
    expect(p.downloadsTotal).toBe(223349265);
    expect(p.downloadsSemana).toBe(936216);
    expect(p.versao).toBe("1.4.5");
    expect(p.licencas).toEqual(["Apache-2.0"]);
    expect(p.linkRepositorio).toBe("https://github.com/exemplo/jason");
    expect(p.snippetMix).toBe('{:jason, "~> 1.4"}');
  });

  it("usa padrões quando faltam downloads e metadados", () => {
    const p = mapearPacote({ name: "kabeam", downloads: {} });
    expect(p.downloadsTotal).toBe(0);
    expect(p.descricao).toBe("");
    expect(p.licencas).toEqual([]);
    expect(p.versao).toBe("0.0.0");
    expect(p.linkHex).toBe("https://hex.pm/packages/kabeam");
    expect(p.snippetMix).toBe('{:kabeam, "~> 0.0"}');
  });

  it("conta versões aposentadas", () => {
    const p = mapearPacote({ name: "x", retirements: { "1.0.0": { reason: "invalid" } } });
    expect(p.aposentadas).toBe(1);
  });
});

describe("snippet mix.exs", () => {
  it("usa a configuração oficial quando existe", () => {
    expect(snippetMix("phoenix", "1.8.3", '{:phoenix, "~> 1.8"}')).toBe('{:phoenix, "~> 1.8"}');
  });

  it("gera requisito ~> maior.menor", () => {
    expect(snippetMix("ecto", "3.13.2")).toBe('{:ecto, "~> 3.13"}');
    expect(snippetMix("solo", null)).toBe('{:solo, ">= 0.0.0"}');
  });

  it("monta bloco deps dos favoritos", () => {
    expect(blocoDeps([])).toBe("");
    const bloco = blocoDeps([
      { nome: "jason", versao: "1.4.5", descricao: "" },
      { nome: "phoenix", versao: "1.8.19", descricao: "" },
    ]);
    expect(bloco).toBe(['defp deps do', "  [", '      {:jason, "~> 1.4"},', '      {:phoenix, "~> 1.8"}', "  ]", "end"].join("\n"));
  });
});

describe("formatação", () => {
  it("formata números", () => {
    expect(formatarNumero(223349265)).toBe("223.349.265");
    expect(formatarCompacto(223349265)).toMatch(/223,3/);
  });

  it("formata datas", () => {
    expect(formatarData(null)).toBe("—");
    expect(formatarData("invalida")).toBe("—");
    expect(formatarData("2026-05-05T14:34:54Z")).toMatch(/2026/);
  });

  it("gera cor estável pelo nome", () => {
    expect(corDoNome("jason")).toBe(corDoNome("jason"));
    expect(corDoNome("jason")).toMatch(/^hsl\(/);
  });
});

describe("filtros e favoritos", () => {
  it("lista licenças disponíveis", () => {
    expect(licencasDisponiveis(pacotes)).toEqual(["Apache-2.0", "BSD-3-Clause", "MIT"]);
  });

  it("filtra por licença e texto", () => {
    expect(filtrarPacotes(pacotes, { licenca: "MIT", texto: "" }).map((p) => p.nome)).toEqual(["phoenix"]);
    expect(filtrarPacotes(pacotes, { licenca: "todas", texto: "JSON" }).map((p) => p.nome)).toEqual(["jason"]);
    expect(filtrarPacotes(pacotes, { licenca: "Apache-2.0", texto: "tele" }).map((p) => p.nome)).toEqual(["telemetry"]);
  });

  it("alterna favoritos", () => {
    const um = alternarFavorito([], pacotes[3]);
    expect(um).toEqual([{ nome: "phoenix", versao: "1.8.19", descricao: pacotes[3].descricao }]);
    expect(alternarFavorito(um, pacotes[3])).toEqual([]);
  });
});
