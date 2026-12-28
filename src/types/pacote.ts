export type OrdenacaoHex = "downloads" | "recent_downloads" | "updated_at" | "name";

export interface PacoteApi {
  name: string;
  meta?: {
    description?: string | null;
    licenses?: string[] | null;
    links?: Record<string, string> | null;
  };
  downloads?: { all?: number; week?: number; day?: number; recent?: number } | null;
  releases?: { version: string; inserted_at?: string; has_docs?: boolean }[];
  latest_version?: string | null;
  latest_stable_version?: string | null;
  inserted_at?: string;
  updated_at?: string;
  html_url?: string;
  docs_html_url?: string | null;
  configs?: Record<string, string> | null;
  retirements?: Record<string, unknown> | null;
}

export interface Pacote {
  nome: string;
  descricao: string;
  licencas: string[];
  downloadsTotal: number;
  downloadsSemana: number;
  downloadsRecentes: number;
  versao: string;
  versaoEstavel: string | null;
  totalVersoes: number;
  criadoEm: string | null;
  atualizadoEm: string | null;
  linkHex: string;
  linkDocs: string | null;
  linkRepositorio: string | null;
  snippetMix: string;
  aposentadas: number;
}

export interface ParametrosPacotes {
  busca: string;
  ordem: OrdenacaoHex;
  pagina: number;
}

export interface Favorito {
  nome: string;
  versao: string;
  descricao: string;
}
