import empresasMayJson from "../../../data/2026-05/empresas.json";
import estabelecimentosMayJson from "../../../data/2026-05/estabelecimentos.json";
import sociosMayJson from "../../../data/2026-05/socios.json";
import simplesMayJson from "../../../data/2026-05/simples.json";
import empresasJunJson from "../../../data/2026-06/empresas.json";
import estabelecimentosJunJson from "../../../data/2026-06/estabelecimentos.json";
import sociosJunJson from "../../../data/2026-06/socios.json";
import simplesJunJson from "../../../data/2026-06/simples.json";
import cnaesJson from "../../../data/dominios/cnaes.json";
import motivosJson from "../../../data/dominios/motivos.json";
import municipiosJson from "../../../data/dominios/municipios.json";
import naturezasJson from "../../../data/dominios/naturezas.json";
import qualificacoesJson from "../../../data/dominios/qualificacoes.json";
import contratantesJson from "../../../data/contratantes.json";
import sancoesJson from "../../../data/plataforma/sancoes.json";
import sinaisJson from "../../../data/plataforma/sinais_plataforma.json";
import scoresJson from "../../../data/derived/scores.json";

import { callGemini } from "@/lib/ai";

export type Empresa = {
  cnpj_basico: string;
  razao_social: string;
  natureza_juridica: string;
  qualificacao_responsavel: string;
  capital_social: string;
  porte_empresa: string;
  ente_federativo_responsavel: string;
};

export type Estabelecimento = {
  cnpj_basico: string;
  cnpj_ordem: string;
  cnpj_dv: string;
  identificador_matriz_filial: string;
  nome_fantasia: string;
  situacao_cadastral: string;
  data_situacao_cadastral: string;
  motivo_situacao_cadastral: string;
  nome_cidade_exterior: string;
  pais: string;
  data_inicio_atividade: string;
  cnae_fiscal_principal: string;
  cnae_fiscal_secundaria: string;
  tipo_logradouro: string;
  logradouro: string;
  numero: string;
  complemento: string;
  bairro: string;
  cep: string;
  uf: string;
  municipio: string;
  ddd_1: string;
  telefone_1: string;
  ddd_2: string;
  telefone_2: string;
  ddd_fax: string;
  fax: string;
  correio_eletronico: string;
  situacao_especial: string;
  data_situacao_especial: string;
};

export type Socio = {
  cnpj_basico: string;
  identificador_socio: string;
  nome_socio_razao_social: string;
  cnpj_cpf_socio: string;
  qualificacao_socio: string;
  data_entrada_sociedade: string;
  pais: string;
  representante_legal: string;
  nome_representante: string;
  qualificacao_representante_legal: string;
  faixa_etaria: string;
};

export type Simples = {
  cnpj_basico: string;
  opcao_pelo_simples: string;
  data_opcao_simples: string;
  data_exclusao_simples: string;
  opcao_pelo_mei: string;
  data_opcao_mei: string;
  data_exclusao_mei: string;
};

export type Dominio = {
  codigo: string;
  descricao: string;
};

export type Origem = "MOCK" | "PUBLICO";

export type PlataformaValor = {
  valor: number;
  origem: Origem;
};

export type SinalPlataforma = {
  cnpj_basico: string;
  numero_contratantes_ecossistema: PlataformaValor;
  indice_aderencia: PlataformaValor;
  indice_conformidade: PlataformaValor;
};

export type SancaoItem = {
  presente: boolean;
  detalhe: string | null;
  data_referencia: string;
  origem: Origem;
};

export type Sancoes = {
  cnpj_basico: string;
  ceis: SancaoItem;
  cnep: SancaoItem;
  cepim: SancaoItem;
};

export type ScoreRow = {
  mes: string;
  cnpj_basico: string;
  score_geral: number;
  faixa_risco: "baixo" | "medio" | "alto";
  pesos: Record<string, number>;
  eixos: Record<string, { score: number; peso: number; contribuicao: number }>;
  penalidades: Array<{ eixo: string; motivo: string; impacto: number }>;
  contexto: Record<string, string | number>;
  delta_maio_junho: number | null;
};

export type Contratante = Empresa & {
  setor: string;
  fornecedores_contratados: string[];
};

export type Fornecedor = {
  empresa: Empresa;
  empresaMay: Empresa;
  estabelecimento: Estabelecimento;
  estabelecimentoMay: Estabelecimento;
  estabelecimentos: Estabelecimento[];
  estabelecimentosMay: Estabelecimento[];
  sociosMay: Socio[];
  sociosJun: Socio[];
  simplesMay: Simples;
  simplesJun: Simples;
  scoreMay: ScoreRow;
  scoreJun: ScoreRow;
  sinais: SinalPlataforma;
  sancoes: Sancoes;
};

export type NivelRiscoOperacional = "baixo" | "medio" | "alto";
export type PorteMinimoSugerido = "indiferente" | "ME" | "EPP" | "DEMAIS";

export type RequisitosBusca = {
  cnaes_alvo: string[];
  palavras_chave: string[];
  regiao: { uf: string | null; cidade: string | null; municipio_codigo: string | null };
  nivel_risco_operacional: NivelRiscoOperacional;
  porte_minimo_sugerido: PorteMinimoSugerido;
  justificativa_curta: string;
};

export type MatchFactor = {
  score: number;
  motivos: string[];
};

export type MatchCandidate = {
  fornecedor: Fornecedor;
  score_local: number;
  eliminado: boolean;
  motivo_eliminacao: string | null;
  fatores: {
    aderencia_atividade: MatchFactor;
    fit_geografico: MatchFactor;
    fit_capacidade: MatchFactor;
    score_geral: MatchFactor;
    penalidades_contextuais: MatchFactor;
    background_prova_social: MatchFactor;
  };
  prova_social: {
    contratantes_ecossistema: number;
    sinal_plataforma: number;
    relacao_com_contratante: boolean;
  };
};

export type MatchAnalysis = {
  analise_match: string;
  reviews: Array<{
    fornecedor: string;
    resumo_risco: string;
    pontos_fortes: string[];
    pontos_atencao: string[];
    leitura_variancia: string;
    prova_social: string;
    adequacao_ao_servico: string;
  }>;
  observacao_decisao: string;
};

export type MatchRunResult = {
  query: string;
  requisitos: RequisitosBusca;
  requisitosOrigem: "gemini" | "fallback";
  contratante: Contratante;
  ranking: MatchCandidate[];
  matches: MatchCandidate[];
  analysis: MatchAnalysis;
  analysisOrigem: "gemini" | "fallback";
  warnings: string[];
};

export const situacoes: Record<string, string> = {
  "02": "Ativa",
  "03": "Suspensa",
  "04": "Inapta",
  "08": "Baixada",
};

export const portes: Record<string, string> = {
  "00": "Nao informado",
  "01": "ME",
  "03": "EPP",
  "05": "Demais",
};

export const eixoLabels: Record<string, string> = {
  situacao_cadastral: "Situacao cadastral",
  quadro_societario: "Quadro societario",
  fiscal: "Fiscal",
  juridico: "Juridico",
  capacidade_operacional: "Capacidade operacional",
};

const empresasMay = empresasMayJson as Empresa[];
const estabelecimentosMay = estabelecimentosMayJson as Estabelecimento[];
const sociosMay = sociosMayJson as Socio[];
const simplesMay = simplesMayJson as Simples[];
const empresasJun = empresasJunJson as Empresa[];
const estabelecimentosJun = estabelecimentosJunJson as Estabelecimento[];
const sociosJun = sociosJunJson as Socio[];
const simplesJun = simplesJunJson as Simples[];
const cnaes = cnaesJson as Dominio[];
const motivos = motivosJson as Dominio[];
const municipios = municipiosJson as Dominio[];
const naturezas = naturezasJson as Dominio[];
const qualificacoes = qualificacoesJson as Dominio[];
const sancoes = sancoesJson as Sancoes[];
const sinais = sinaisJson as SinalPlataforma[];
const scores = scoresJson as ScoreRow[];

export const contratantes = contratantesJson as Contratante[];
export const dominios = {
  cnaes: toMap(cnaes),
  motivos: toMap(motivos),
  municipios: toMap(municipios),
  naturezas: toMap(naturezas),
  qualificacoes: toMap(qualificacoes),
};

const cnaeCodes = new Set(cnaes.map((item) => item.codigo));
const municipioUfByCodigo = new Map<string, string>();

for (const estabelecimento of estabelecimentosJun) {
  municipioUfByCodigo.set(estabelecimento.municipio, estabelecimento.uf);
}

function toMap(rows: Dominio[]) {
  return new Map(rows.map((row) => [row.codigo, row.descricao]));
}

function groupByCnpj<T extends { cnpj_basico: string }>(rows: T[]) {
  return rows.reduce<Record<string, T[]>>((acc, row) => {
    acc[row.cnpj_basico] = [...(acc[row.cnpj_basico] ?? []), row];
    return acc;
  }, {});
}

function indexByCnpj<T extends { cnpj_basico: string }>(rows: T[]) {
  return new Map(rows.map((row) => [row.cnpj_basico, row]));
}

function indexScore(month: string) {
  return new Map(scores.filter((row) => row.mes === month).map((row) => [row.cnpj_basico, row]));
}

function clamp(value: number, min = 0, max = 100) {
  return Math.min(max, Math.max(min, value));
}

export function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function capitalToNumber(value: string) {
  return Number(value.replace(".", "").replace(",", "."));
}

export function formatCurrency(value: string) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(capitalToNumber(value));
}

export function formatDate(value: string) {
  if (!value || value === "00000000") {
    return "Vazio";
  }
  return `${value.slice(6, 8)}/${value.slice(4, 6)}/${value.slice(0, 4)}`;
}

export function formatCnpj(estabelecimento: Estabelecimento) {
  const base = estabelecimento.cnpj_basico;
  return `${base.slice(0, 2)}.${base.slice(2, 5)}.${base.slice(5, 8)}/${estabelecimento.cnpj_ordem}-${estabelecimento.cnpj_dv}`;
}

export function riscoLabel(faixa: ScoreRow["faixa_risco"]) {
  if (faixa === "baixo") return "Baixo risco";
  if (faixa === "medio") return "Risco medio";
  return "Alto risco";
}

export function splitSecondaryCnaes(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function getFornecedorCnaes(fornecedor: Fornecedor) {
  return [fornecedor.estabelecimento.cnae_fiscal_principal, ...splitSecondaryCnaes(fornecedor.estabelecimento.cnae_fiscal_secundaria)];
}

const fornecedores = buildFornecedores();
const fornecedoresByCnpj = new Map(fornecedores.map((fornecedor) => [fornecedor.empresa.cnpj_basico, fornecedor]));
const contratantesByCnpj = new Map(contratantes.map((contratante) => [contratante.cnpj_basico, contratante]));

export const fornecedoresData = fornecedores;

export function getFornecedorByCnpj(cnpjBasico: string) {
  return fornecedoresByCnpj.get(cnpjBasico) ?? null;
}

export function getContratanteByCnpj(cnpjBasico: string) {
  return contratantesByCnpj.get(cnpjBasico) ?? contratantes[0];
}

function buildFornecedores(): Fornecedor[] {
  const empresasMayByCnpj = indexByCnpj(empresasMay);
  const estabsMayByCnpj = groupByCnpj(estabelecimentosMay);
  const estabsJunByCnpj = groupByCnpj(estabelecimentosJun);
  const sociosMayByCnpj = groupByCnpj(sociosMay);
  const sociosJunByCnpj = groupByCnpj(sociosJun);
  const simplesMayByCnpj = indexByCnpj(simplesMay);
  const simplesJunByCnpj = indexByCnpj(simplesJun);
  const scoreMayByCnpj = indexScore("2026-05");
  const scoreJunByCnpj = indexScore("2026-06");
  const sinaisByCnpj = indexByCnpj(sinais);
  const sancoesByCnpj = indexByCnpj(sancoes);

  return empresasJun
    .map((empresa) => {
      const estabelecimentos = estabsJunByCnpj[empresa.cnpj_basico] ?? [];
      const estabelecimentosMesAnterior = estabsMayByCnpj[empresa.cnpj_basico] ?? [];
      const estabelecimento = estabelecimentos.find((row) => row.identificador_matriz_filial === "1");
      const estabelecimentoMay = estabelecimentosMesAnterior.find((row) => row.identificador_matriz_filial === "1");
      const empresaMay = empresasMayByCnpj.get(empresa.cnpj_basico);
      const scoreMay = scoreMayByCnpj.get(empresa.cnpj_basico);
      const scoreJun = scoreJunByCnpj.get(empresa.cnpj_basico);
      const simplesMayRow = simplesMayByCnpj.get(empresa.cnpj_basico);
      const simplesJunRow = simplesJunByCnpj.get(empresa.cnpj_basico);
      const sinaisRow = sinaisByCnpj.get(empresa.cnpj_basico);
      const sancoesRow = sancoesByCnpj.get(empresa.cnpj_basico);

      if (
        !empresaMay ||
        !estabelecimento ||
        !estabelecimentoMay ||
        !scoreMay ||
        !scoreJun ||
        !simplesMayRow ||
        !simplesJunRow ||
        !sinaisRow ||
        !sancoesRow
      ) {
        throw new Error(`Dados incompletos para ${empresa.cnpj_basico}`);
      }

      return {
        empresa,
        empresaMay,
        estabelecimento,
        estabelecimentoMay,
        estabelecimentos,
        estabelecimentosMay: estabelecimentosMesAnterior,
        sociosMay: sociosMayByCnpj[empresa.cnpj_basico] ?? [],
        sociosJun: sociosJunByCnpj[empresa.cnpj_basico] ?? [],
        simplesMay: simplesMayRow,
        simplesJun: simplesJunRow,
        scoreMay,
        scoreJun,
        sinais: sinaisRow,
        sancoes: sancoesRow,
      };
    })
    .sort((a, b) => b.scoreJun.score_geral - a.scoreJun.score_geral);
}

const serviceRules: Array<{
  terms: string[];
  cnaes: string[];
  risk?: NivelRiscoOperacional;
  porte?: PorteMinimoSugerido;
}> = [
  { terms: ["limpeza", "conservacao", "higienizacao"], cnaes: ["8121400", "8129000", "8111700"], risk: "medio" },
  { terms: ["altura", "fachada"], cnaes: ["8129000", "4330404", "8121400"], risk: "alto", porte: "EPP" },
  { terms: ["seguranca", "vigilancia"], cnaes: ["8011101", "8020001"], risk: "alto", porte: "EPP" },
  { terms: ["monitoramento"], cnaes: ["8020001", "8011101"], risk: "medio" },
  { terms: ["eletrica", "eletricidade", "energia"], cnaes: ["4321500"], risk: "alto", porte: "EPP" },
  { terms: ["hidraulica", "gas", "sanitaria"], cnaes: ["4322301"], risk: "medio" },
  { terms: ["pintura"], cnaes: ["4330404"], risk: "alto", porte: "EPP" },
  { terms: ["obra", "alvenaria", "predial"], cnaes: ["4399103", "4330404", "4321500", "4322301"], risk: "alto", porte: "EPP" },
  { terms: ["facilities", "edificio", "edificios", "condominio"], cnaes: ["8111700", "8121400", "8211300"], risk: "medio" },
  { terms: ["transporte", "carga", "logistica"], cnaes: ["4930201", "4930202"], risk: "medio" },
  { terms: ["software", "sistema", "desenvolvimento"], cnaes: ["6201501", "6204000"], risk: "baixo" },
  { terms: ["tecnologia", "ti", "dados", "nuvem"], cnaes: ["6204000", "6311900", "6201501"], risk: "baixo" },
  { terms: ["consultoria", "compliance", "gestao"], cnaes: ["7020400"], risk: "baixo" },
  { terms: ["paisagismo", "jardinagem"], cnaes: ["8130300"], risk: "baixo" },
  { terms: ["administrativo", "escritorio", "apoio"], cnaes: ["8211300", "7020400"], risk: "baixo" },
  { terms: ["maquina", "equipamento", "manutencao"], cnaes: ["3314710", "4321500"], risk: "medio" },
];

const stopwords = new Set([
  "busco",
  "procuro",
  "preciso",
  "prestador",
  "servico",
  "servicos",
  "empresa",
  "fornecedor",
  "que",
  "para",
  "com",
  "sem",
  "uma",
  "um",
  "de",
  "do",
  "da",
  "dos",
  "das",
  "em",
  "na",
  "no",
  "regiao",
]);

function inferRegion(query: string): RequisitosBusca["regiao"] {
  const normalized = normalizeText(query);

  for (const municipio of municipios) {
    if (normalized.includes(normalizeText(municipio.descricao))) {
      return {
        uf: municipioUfByCodigo.get(municipio.codigo) ?? null,
        cidade: municipio.descricao,
        municipio_codigo: municipio.codigo,
      };
    }
  }

  const stateRules: Array<[string[], string]> = [
    [[" sao paulo ", " sp "], "SP"],
    [[" rio de janeiro ", " rj "], "RJ"],
    [[" minas gerais ", " mg "], "MG"],
    [[" parana ", " pr "], "PR"],
    [[" rio grande do sul ", " rs "], "RS"],
    [[" brasilia ", " distrito federal ", " df "], "DF"],
  ];

  const padded = ` ${normalized} `;
  for (const [terms, uf] of stateRules) {
    if (terms.some((term) => padded.includes(term))) {
      return { uf, cidade: null, municipio_codigo: null };
    }
  }

  return { uf: null, cidade: null, municipio_codigo: null };
}

export function interpretRequirementsFallback(query: string): RequisitosBusca {
  const normalized = normalizeText(query);
  const matchedRules = serviceRules.filter((rule) => rule.terms.some((term) => normalized.includes(term)));
  const cnaesAlvo = Array.from(new Set(matchedRules.flatMap((rule) => rule.cnaes))).filter((code) => cnaeCodes.has(code));
  const matchedTerms = Array.from(new Set(matchedRules.flatMap((rule) => rule.terms).filter((term) => normalized.includes(term))));
  const freeTerms = normalized
    .split(/[^a-z0-9]+/)
    .filter((term) => term.length >= 4 && !stopwords.has(term))
    .slice(0, 8);
  const riskOrder: Record<NivelRiscoOperacional, number> = { baixo: 1, medio: 2, alto: 3 };
  const risk =
    matchedRules
      .map((rule) => rule.risk ?? "baixo")
      .sort((a, b) => riskOrder[b] - riskOrder[a])[0] ?? "baixo";
  const porte =
    matchedRules.find((rule) => rule.porte)?.porte ?? (risk === "alto" ? "EPP" : risk === "medio" ? "ME" : "indiferente");

  return {
    cnaes_alvo: cnaesAlvo,
    palavras_chave: Array.from(new Set([...matchedTerms, ...freeTerms])).slice(0, 10),
    regiao: inferRegion(query),
    nivel_risco_operacional: risk,
    porte_minimo_sugerido: porte,
    justificativa_curta:
      risk === "alto"
        ? "Busca envolve operacao sensivel ou servico em ambiente de maior risco."
        : "Requisitos inferidos por palavras-chave do texto livre.",
  };
}

function normalizeRequirements(candidate: unknown, fallback: RequisitosBusca): RequisitosBusca | null {
  if (!candidate || typeof candidate !== "object") {
    return null;
  }

  const value = candidate as Partial<RequisitosBusca>;
  const risk = value.nivel_risco_operacional;
  const porte = value.porte_minimo_sugerido;
  const regiao = value.regiao;

  if (risk !== "baixo" && risk !== "medio" && risk !== "alto") {
    return null;
  }

  const normalizedPorte: PorteMinimoSugerido =
    porte === "ME" || porte === "EPP" || porte === "DEMAIS" || porte === "indiferente" ? porte : fallback.porte_minimo_sugerido;

  const cnaesAlvo = Array.isArray(value.cnaes_alvo)
    ? value.cnaes_alvo
        .map((item) => String(item).replace(/\D/g, ""))
        .filter((item) => item.length >= 2)
        .filter((item) => item.length < 7 || cnaeCodes.has(item))
        .slice(0, 8)
    : fallback.cnaes_alvo;

  const palavrasChave = Array.isArray(value.palavras_chave)
    ? value.palavras_chave.map((item) => normalizeText(String(item)).trim()).filter(Boolean).slice(0, 10)
    : fallback.palavras_chave;

  const cidade = typeof regiao?.cidade === "string" && regiao.cidade.trim() ? regiao.cidade.trim().toUpperCase() : null;
  let municipioCodigo =
    typeof regiao?.municipio_codigo === "string" && regiao.municipio_codigo.trim() ? regiao.municipio_codigo.trim() : null;

  if (!municipioCodigo && cidade) {
    municipioCodigo =
      municipios.find((municipio) => normalizeText(municipio.descricao) === normalizeText(cidade))?.codigo ?? null;
  }

  const uf =
    typeof regiao?.uf === "string" && regiao.uf.trim()
      ? regiao.uf.trim().toUpperCase()
      : municipioCodigo
        ? municipioUfByCodigo.get(municipioCodigo) ?? null
        : null;

  return {
    cnaes_alvo: cnaesAlvo.length ? cnaesAlvo : fallback.cnaes_alvo,
    palavras_chave: palavrasChave.length ? palavrasChave : fallback.palavras_chave,
    regiao: { uf, cidade, municipio_codigo: municipioCodigo },
    nivel_risco_operacional: risk,
    porte_minimo_sugerido: normalizedPorte,
    justificativa_curta:
      typeof value.justificativa_curta === "string" && value.justificativa_curta.trim()
        ? value.justificativa_curta.trim()
        : fallback.justificativa_curta,
  };
}

function cnaeDescription(code: string) {
  return dominios.cnaes.get(code) ?? code;
}

function scoreAderencia(fornecedor: Fornecedor, requisitos: RequisitosBusca): MatchFactor {
  const principal = fornecedor.estabelecimento.cnae_fiscal_principal;
  const secundarios = splitSecondaryCnaes(fornecedor.estabelecimento.cnae_fiscal_secundaria);
  const allCnaes = [principal, ...secundarios];
  const searchable = normalizeText(
    [
      fornecedor.empresa.razao_social,
      fornecedor.estabelecimento.nome_fantasia,
      ...allCnaes.map(cnaeDescription),
    ].join(" "),
  );

  let cnaeScore = requisitos.cnaes_alvo.length ? 0 : 45;
  const motivos: string[] = [];

  for (const requested of requisitos.cnaes_alvo) {
    const matchesPrincipal = principal === requested || principal.startsWith(requested) || requested.startsWith(principal);
    const secondaryMatch = secundarios.find((code) => code === requested || code.startsWith(requested) || requested.startsWith(code));

    if (matchesPrincipal) {
      cnaeScore = Math.max(cnaeScore, requested.length >= 7 ? 82 : 74);
      motivos.push(`CNAE principal ${principal} aderente a ${requested}`);
    } else if (secondaryMatch) {
      cnaeScore = Math.max(cnaeScore, requested.length >= 7 ? 68 : 58);
      motivos.push(`CNAE secundario ${secondaryMatch} aderente a ${requested}`);
    }
  }

  const keywordMatches = requisitos.palavras_chave.filter((term) => searchable.includes(normalizeText(term)));
  const keywordScore = requisitos.palavras_chave.length
    ? Math.round((keywordMatches.length / requisitos.palavras_chave.length) * 22)
    : 8;

  if (keywordMatches.length) {
    motivos.push(`Palavras-chave encontradas: ${keywordMatches.join(", ")}`);
  }

  if (!motivos.length) {
    motivos.push("Sem aderencia direta de CNAE ou palavras-chave.");
  }

  return { score: clamp(cnaeScore + keywordScore), motivos };
}

function scoreGeografia(fornecedor: Fornecedor, requisitos: RequisitosBusca): MatchFactor {
  const { regiao } = requisitos;

  if (!regiao.uf && !regiao.municipio_codigo) {
    return { score: 70, motivos: ["Busca sem regiao explicita."] };
  }

  if (regiao.municipio_codigo && fornecedor.estabelecimento.municipio === regiao.municipio_codigo) {
    return { score: 100, motivos: [`Mesma cidade: ${dominios.municipios.get(fornecedor.estabelecimento.municipio)}.`] };
  }

  if (regiao.uf && fornecedor.estabelecimento.uf === regiao.uf) {
    return { score: 75, motivos: [`Mesmo estado: ${regiao.uf}.`] };
  }

  return {
    score: 40,
    motivos: [`Fora da regiao pedida: ${fornecedor.estabelecimento.uf}.`],
  };
}

function porteRank(porte: string) {
  if (porte === "05") return 3;
  if (porte === "03") return 2;
  if (porte === "01") return 1;
  return 0;
}

function requiredPorteRank(porte: PorteMinimoSugerido) {
  if (porte === "DEMAIS") return 3;
  if (porte === "EPP") return 2;
  if (porte === "ME") return 1;
  return 0;
}

function scoreCapital(capital: number, risk: NivelRiscoOperacional) {
  if (risk === "alto") {
    if (capital >= 300_000) return 100;
    if (capital >= 150_000) return 78;
    if (capital >= 100_000) return 62;
    return 38;
  }

  if (risk === "medio") {
    if (capital >= 150_000) return 100;
    if (capital >= 100_000) return 82;
    if (capital >= 50_000) return 65;
    return 45;
  }

  if (capital >= 50_000) return 100;
  return 70;
}

function scoreCapacidade(fornecedor: Fornecedor, requisitos: RequisitosBusca): MatchFactor {
  const requiredRank = requiredPorteRank(requisitos.porte_minimo_sugerido);
  const currentRank = porteRank(fornecedor.empresa.porte_empresa);
  const capital = capitalToNumber(fornecedor.empresa.capital_social);
  const activeBranches = fornecedor.estabelecimentos.filter((item) => item.situacao_cadastral === "02").length;
  const porteScore = requiredRank === 0 ? 85 : currentRank >= requiredRank ? 100 : Math.max(35, 70 - (requiredRank - currentRank) * 18);
  const branchScore = activeBranches > 1 ? 100 : requisitos.nivel_risco_operacional === "alto" ? 68 : 85;
  const score = Math.round(porteScore * 0.35 + scoreCapital(capital, requisitos.nivel_risco_operacional) * 0.45 + branchScore * 0.2);
  const motivos = [
    `Porte ${portes[fornecedor.empresa.porte_empresa]} frente ao minimo ${requisitos.porte_minimo_sugerido}.`,
    `Capital social ${formatCurrency(fornecedor.empresa.capital_social)}.`,
    `${activeBranches} estabelecimento(s) ativo(s) na base.`,
  ];

  return { score: clamp(score), motivos };
}

export function contratantesDoFornecedor(cnpjBasico: string) {
  return contratantes.filter((contratante) => contratante.fornecedores_contratados.includes(cnpjBasico));
}

function scoreBackground(fornecedor: Fornecedor, contratante: Contratante): MatchFactor {
  const ecossistema = contratantesDoFornecedor(fornecedor.empresa.cnpj_basico).length;
  const sinalPlataforma = fornecedor.sinais.numero_contratantes_ecossistema.valor;
  const relacaoComContratante = contratante.fornecedores_contratados.includes(fornecedor.empresa.cnpj_basico);
  const score = clamp(ecossistema * 18 + Math.min(20, sinalPlataforma * 2) + (relacaoComContratante ? 20 : 0));
  const motivos = [
    `Atende ${ecossistema} contratante(s) no ecossistema.`,
    `Sinal de plataforma: ${sinalPlataforma} contratantes.`,
  ];

  if (relacaoComContratante) {
    motivos.push("Ja consta como fornecedor da contratante selecionada.");
  }

  return { score, motivos };
}

function scorePenalidadesContextuais(fornecedor: Fornecedor, requisitos: RequisitosBusca): MatchFactor {
  const motivos: string[] = [];
  let penalty = 0;

  if (fornecedor.sancoes.ceis.presente) {
    penalty += 30;
    motivos.push("Consta CEIS na base de sancoes.");
  }

  if (fornecedor.sancoes.cnep.presente) {
    penalty += 30;
    motivos.push("Consta CNEP na base de sancoes.");
  }

  if (fornecedor.sancoes.cepim.presente) {
    penalty += 15;
    motivos.push("Consta CEPIM na base de sancoes.");
  }

  if (fornecedor.estabelecimento.situacao_cadastral !== "02") {
    penalty += 25;
    motivos.push(`Situacao cadastral ${situacoes[fornecedor.estabelecimento.situacao_cadastral] ?? fornecedor.estabelecimento.situacao_cadastral}.`);
  }

  if (requisitos.nivel_risco_operacional === "alto" && fornecedor.scoreJun.score_geral < 85) {
    penalty += 10;
    motivos.push("Score geral abaixo do patamar preferencial para risco operacional alto.");
  }

  if (!motivos.length) {
    motivos.push("Sem penalidade contextual relevante.");
  }

  return { score: penalty, motivos };
}

function eliminationReason(fornecedor: Fornecedor, requisitos: RequisitosBusca) {
  if (requisitos.nivel_risco_operacional !== "alto") {
    return null;
  }

  if (fornecedor.sancoes.ceis.presente) {
    return "Eliminado para risco alto por presenca em CEIS.";
  }

  if (fornecedor.sancoes.cnep.presente) {
    return "Eliminado para risco alto por presenca em CNEP.";
  }

  if (fornecedor.estabelecimento.situacao_cadastral !== "02") {
    return "Eliminado para risco alto por situacao cadastral nao ativa.";
  }

  return null;
}

export function rankFornecedores(requisitos: RequisitosBusca, contratante: Contratante) {
  return fornecedores
    .map<MatchCandidate>((fornecedor) => {
      const aderencia = scoreAderencia(fornecedor, requisitos);
      const geografia = scoreGeografia(fornecedor, requisitos);
      const capacidade = scoreCapacidade(fornecedor, requisitos);
      const background = scoreBackground(fornecedor, contratante);
      const penalidades = scorePenalidadesContextuais(fornecedor, requisitos);
      const motivoEliminacao = eliminationReason(fornecedor, requisitos);
      const scoreLocal = Math.round(
        clamp(
          fornecedor.scoreJun.score_geral * 0.35 +
            aderencia.score * 0.25 +
            geografia.score * 0.15 +
            capacidade.score * 0.15 +
            background.score * 0.1 -
            penalidades.score,
        ),
      );

      return {
        fornecedor,
        score_local: scoreLocal,
        eliminado: Boolean(motivoEliminacao),
        motivo_eliminacao: motivoEliminacao,
        fatores: {
          aderencia_atividade: aderencia,
          fit_geografico: geografia,
          fit_capacidade: capacidade,
          score_geral: {
            score: fornecedor.scoreJun.score_geral,
            motivos: [`Score geral atual: ${fornecedor.scoreJun.score_geral}.`],
          },
          penalidades_contextuais: penalidades,
          background_prova_social: background,
        },
        prova_social: {
          contratantes_ecossistema: contratantesDoFornecedor(fornecedor.empresa.cnpj_basico).length,
          sinal_plataforma: fornecedor.sinais.numero_contratantes_ecossistema.valor,
          relacao_com_contratante: contratante.fornecedores_contratados.includes(fornecedor.empresa.cnpj_basico),
        },
      };
    })
    .sort((a, b) => {
      if (a.eliminado !== b.eliminado) return a.eliminado ? 1 : -1;
      return b.score_local - a.score_local;
    });
}

export function selectMatches(ranking: MatchCandidate[]) {
  return ranking.filter((candidate) => !candidate.eliminado && candidate.score_local >= 70).slice(0, 3);
}

export function getMudancasRelevantes(fornecedor: Fornecedor) {
  const mudancas: string[] = [];

  if (fornecedor.estabelecimentoMay.situacao_cadastral !== fornecedor.estabelecimento.situacao_cadastral) {
    mudancas.push(
      `Situacao cadastral: ${situacoes[fornecedor.estabelecimentoMay.situacao_cadastral]} -> ${situacoes[fornecedor.estabelecimento.situacao_cadastral]}.`,
    );
  }

  if (fornecedor.sociosMay.length !== fornecedor.sociosJun.length) {
    mudancas.push(`Socios: ${fornecedor.sociosMay.length} -> ${fornecedor.sociosJun.length}.`);
  }

  if (fornecedor.simplesMay.opcao_pelo_simples !== fornecedor.simplesJun.opcao_pelo_simples) {
    mudancas.push(`Opcao pelo Simples: ${fornecedor.simplesMay.opcao_pelo_simples} -> ${fornecedor.simplesJun.opcao_pelo_simples}.`);
  }

  if (!mudancas.length) {
    mudancas.push("Sem mudanca relevante entre maio e junho nos campos monitorados.");
  }

  return mudancas;
}

function supplierAiProfile(candidate: MatchCandidate) {
  const { fornecedor } = candidate;
  return {
    cnpj_basico: fornecedor.empresa.cnpj_basico,
    razao_social: fornecedor.empresa.razao_social,
    nome_fantasia: fornecedor.estabelecimento.nome_fantasia,
    cnae_principal: {
      codigo: fornecedor.estabelecimento.cnae_fiscal_principal,
      descricao: cnaeDescription(fornecedor.estabelecimento.cnae_fiscal_principal),
      origem: "PUBLICO" as Origem,
    },
    localizacao: {
      uf: fornecedor.estabelecimento.uf,
      cidade: dominios.municipios.get(fornecedor.estabelecimento.municipio) ?? fornecedor.estabelecimento.municipio,
      origem: "PUBLICO" as Origem,
    },
    situacao_cadastral: {
      codigo: fornecedor.estabelecimento.situacao_cadastral,
      label: situacoes[fornecedor.estabelecimento.situacao_cadastral] ?? fornecedor.estabelecimento.situacao_cadastral,
      origem: "PUBLICO" as Origem,
    },
    score_geral: fornecedor.scoreJun.score_geral,
    score_local: candidate.score_local,
    nivel_risco: fornecedor.scoreJun.faixa_risco,
    eixos: fornecedor.scoreJun.eixos,
    fatores_negativos: [
      ...fornecedor.scoreJun.penalidades.map((item) => ({ ...item, origem: "PUBLICO" as Origem })),
      ...candidate.fatores.penalidades_contextuais.motivos
        .filter((motivo) => motivo !== "Sem penalidade contextual relevante.")
        .map((motivo) => ({ eixo: "contextual", motivo, impacto: -candidate.fatores.penalidades_contextuais.score, origem: "MOCK" as Origem })),
    ],
    fatores_match: candidate.fatores,
    variancia: {
      delta_maio_junho: fornecedor.scoreJun.delta_maio_junho,
      mudancas_relevantes: getMudancasRelevantes(fornecedor),
    },
    sinais: [
      { rotulo: "CNAE principal", valor: cnaeDescription(fornecedor.estabelecimento.cnae_fiscal_principal), origem: "PUBLICO" as Origem },
      { rotulo: "Situacao cadastral", valor: situacoes[fornecedor.estabelecimento.situacao_cadastral], origem: "PUBLICO" as Origem },
      { rotulo: "Contratantes no ecossistema", valor: candidate.prova_social.contratantes_ecossistema, origem: "MOCK" as Origem },
      { rotulo: "Indice de aderencia", valor: fornecedor.sinais.indice_aderencia.valor, origem: fornecedor.sinais.indice_aderencia.origem },
      { rotulo: "Indice de conformidade", valor: fornecedor.sinais.indice_conformidade.valor, origem: fornecedor.sinais.indice_conformidade.origem },
    ],
    prova_social: {
      numero_contratantes_ecossistema: candidate.prova_social.contratantes_ecossistema,
      sinal_plataforma: fornecedor.sinais.numero_contratantes_ecossistema.valor,
    },
    relacao_com_contratante: candidate.prova_social.relacao_com_contratante,
    fator_eliminatorio: candidate.motivo_eliminacao,
  };
}

function currentSuppliersForRequest(contratante: Contratante, requisitos: RequisitosBusca) {
  return contratante.fornecedores_contratados
    .map((cnpj) => fornecedoresByCnpj.get(cnpj))
    .filter((fornecedor): fornecedor is Fornecedor => Boolean(fornecedor))
    .filter((fornecedor) => {
      const cnaesFornecedor = getFornecedorCnaes(fornecedor);
      return requisitos.cnaes_alvo.some((requested) =>
        cnaesFornecedor.some((code) => code === requested || code.startsWith(requested) || requested.startsWith(code)),
      );
    })
    .map((fornecedor) => ({
      cnpj_basico: fornecedor.empresa.cnpj_basico,
      razao_social: fornecedor.empresa.razao_social,
      cnae_principal: fornecedor.estabelecimento.cnae_fiscal_principal,
      score_geral: fornecedor.scoreJun.score_geral,
    }));
}

function buildInterpretationPrompt(query: string) {
  return `Voce interpreta buscas livres de fornecedores para a plataforma wehandle.
Responda estritamente em JSON valido, sem texto fora do JSON e sem cercas de codigo.
Use apenas os CNAEs e municipios permitidos abaixo.

Busca da contratante:
${JSON.stringify(query)}

CNAEs permitidos:
${JSON.stringify(cnaes)}

Municipios permitidos:
${JSON.stringify(municipios)}

Regras:
- "altura", "eletrica", "seguranca", "obra", "alvenaria" ou risco de execucao fisica indicam nivel_risco_operacional "alto".
- "Campinas" deve ser SP, municipio_codigo "6291".
- cnaes_alvo deve conter codigos ou prefixos candidatos, sempre da lista permitida.
- Se nao houver regiao, use uf/cidade/municipio_codigo null.
- porte_minimo_sugerido deve ser "indiferente", "ME", "EPP" ou "DEMAIS".

Formato exato:
{
  "cnaes_alvo": ["8121400"],
  "palavras_chave": ["limpeza"],
  "regiao": {"uf": "SP", "cidade": "CAMPINAS", "municipio_codigo": "6291"},
  "nivel_risco_operacional": "baixo|medio|alto",
  "porte_minimo_sugerido": "indiferente|ME|EPP|DEMAIS",
  "justificativa_curta": "frase curta"
}`;
}

function buildAnalysisPrompt(input: {
  query: string;
  requisitos: RequisitosBusca;
  contratante: Contratante;
  matches: MatchCandidate[];
}) {
  const payload = {
    contexto_busca: {
      texto_livre: input.query,
      requisitos_interpretados: input.requisitos,
    },
    contratante: {
      cnpj_basico: input.contratante.cnpj_basico,
      razao_social: input.contratante.razao_social,
      setor: input.contratante.setor,
      fornecedores_contratados: input.contratante.fornecedores_contratados,
      fornecedores_atuais_mesmo_tipo: currentSuppliersForRequest(input.contratante, input.requisitos),
    },
    fornecedores: input.matches.map(supplierAiProfile),
  };

  return `Voce e o analista de risco de fornecedores da plataforma wehandle. Sua funcao e INTERPRETAR e EXPLICAR dados de conformidade ja calculados, transformando numeros e fatores em uma analise clara e acionavel para a empresa contratante. Voce NAO calcula scores, NAO atribui notas e NAO decide o ranking. Esses valores chegam prontos e sao a verdade. Seu papel e traduzir os dados em linguagem de negocio.

REGRAS INVIOLAVEIS:
1. Use SOMENTE os dados fornecidos no input. Nunca invente pendencias, sancoes, processos, certidoes, socios, valores ou qualquer fato que nao esteja nos dados.
2. Se um dado nao foi fornecido, diga que nao ha informacao disponivel.
3. Nao recalcule nem questione o SCORE GERAL, o SCORE LOCAL nem o nivel de risco. Voce os explica, nao os altera.
4. Distinga sempre a origem de cada sinal: dados oficiais vêm de cadastros e orgaos publicos; sinais de plataforma sao indicadores internos da wehandle.
5. Seja objetivo e equilibrado. Nao recomende contratar ou nao contratar de forma categorica.
6. Nao emita juizo juridico definitivo nem afirme culpa. Descreva o que os registros indicam.

Responda ESTRITAMENTE em JSON valido, sem texto fora do JSON e sem cercas de codigo. Use portugues do Brasil, tom profissional e conciso.

Formato obrigatorio:
{
  "analise_match": "2 a 4 frases comparando os finalistas entre si.",
  "reviews": [
    {
      "fornecedor": "razao social",
      "resumo_risco": "1 a 2 frases",
      "pontos_fortes": ["item curto"],
      "pontos_atencao": ["item curto baseado em fatores reais"],
      "leitura_variancia": "1 frase",
      "prova_social": "1 frase citando quando for indicador interno wehandle",
      "adequacao_ao_servico": "1 frase"
    }
  ],
  "observacao_decisao": "1 frase neutra"
}

Input JSON:
${JSON.stringify(payload, null, 2)}`;
}

function deterministicAnalysis(query: string, requisitos: RequisitosBusca, matches: MatchCandidate[]): MatchAnalysis {
  if (!matches.length) {
    return {
      analise_match:
        "Nenhum fornecedor ultrapassou o limiar minimo do match. Os candidatos foram impactados por baixa aderencia, fit geografico/capacidade insuficiente ou fatores eliminatorios para o risco operacional informado.",
      reviews: [],
      observacao_decisao:
        "A decisao final e da contratante e esta leitura considera apenas os dados disponiveis na base.",
    };
  }

  return {
    analise_match:
      matches.length === 1
        ? "Um fornecedor passou pelo limiar minimo. Ele combina melhor aderencia ao pedido, score geral e contexto operacional do que os demais candidatos avaliados."
        : "Os finalistas foram ordenados pelo score local, combinando aderencia ao servico, regiao, capacidade, score geral e prova social. A diferenca entre eles deve ser lida principalmente pelos fatores de aderencia, risco e fit geografico.",
    reviews: matches.map((candidate) => {
      const { fornecedor } = candidate;
      const mudancas = getMudancasRelevantes(fornecedor);
      const pontosAtencao = fornecedor.scoreJun.penalidades.map((item) => item.motivo);
      if (candidate.motivo_eliminacao) pontosAtencao.unshift(candidate.motivo_eliminacao);

      return {
        fornecedor: fornecedor.empresa.razao_social,
        resumo_risco: `${riscoLabel(fornecedor.scoreJun.faixa_risco)} pelo score geral de junho. Os principais fatores negativos aparecem nos eixos ja calculados.`,
        pontos_fortes: [
          `Score local ${candidate.score_local} no ranking.`,
          candidate.fatores.aderencia_atividade.motivos[0],
          candidate.fatores.background_prova_social.motivos[0],
        ].filter(Boolean),
        pontos_atencao: pontosAtencao.length ? pontosAtencao.slice(0, 3) : ["Sem penalizacao relevante no periodo atual."],
        leitura_variancia: `${fornecedor.scoreJun.delta_maio_junho && fornecedor.scoreJun.delta_maio_junho > 0 ? "Melhorou" : fornecedor.scoreJun.delta_maio_junho && fornecedor.scoreJun.delta_maio_junho < 0 ? "Piorou" : "Ficou estavel"} de maio para junho. ${mudancas[0]}`,
        prova_social: `Atende ${candidate.prova_social.contratantes_ecossistema} contratante(s) no ecossistema; este e um indicador interno wehandle.`,
        adequacao_ao_servico: `A adequacao ao pedido "${query}" vem dos fatores de atividade, regiao e capacidade ja calculados.`,
      };
    }),
    observacao_decisao:
      "A decisao final e da contratante e esta analise se baseia apenas nos dados disponiveis no input.",
  };
}

function isMatchAnalysis(value: unknown): value is MatchAnalysis {
  if (!value || typeof value !== "object") return false;
  const analysis = value as MatchAnalysis;
  return (
    typeof analysis.analise_match === "string" &&
    Array.isArray(analysis.reviews) &&
    typeof analysis.observacao_decisao === "string"
  );
}

export async function runSupplierMatch(query: string, contratanteCnpj: string): Promise<MatchRunResult> {
  const contratante = getContratanteByCnpj(contratanteCnpj);
  const fallbackRequirements = interpretRequirementsFallback(query);
  const warnings: string[] = [];
  let requisitos = fallbackRequirements;
  let requisitosOrigem: MatchRunResult["requisitosOrigem"] = "fallback";

  const interpretation = await callGemini<RequisitosBusca>(buildInterpretationPrompt(query));
  if (interpretation.ok) {
    const normalized = normalizeRequirements(interpretation.data, fallbackRequirements);
    if (normalized) {
      requisitos = normalized;
      requisitosOrigem = "gemini";
    } else {
      warnings.push("A interpretacao do Gemini veio fora do contrato. Usei a interpretacao deterministica.");
    }
  } else {
    warnings.push(interpretation.message);
  }

  const ranking = rankFornecedores(requisitos, contratante);
  const matches = selectMatches(ranking);
  let analysis = deterministicAnalysis(query, requisitos, matches);
  let analysisOrigem: MatchRunResult["analysisOrigem"] = "fallback";

  if (matches.length) {
    const aiAnalysis = await callGemini<MatchAnalysis>(buildAnalysisPrompt({ query, requisitos, contratante, matches }));
    if (aiAnalysis.ok && isMatchAnalysis(aiAnalysis.data)) {
      analysis = aiAnalysis.data;
      analysisOrigem = "gemini";
    } else if (aiAnalysis.ok) {
      warnings.push("A analise do Gemini veio fora do contrato. Usei a analise deterministica.");
    } else {
      warnings.push(aiAnalysis.message);
    }
  }

  return {
    query,
    requisitos,
    requisitosOrigem,
    contratante,
    ranking,
    matches,
    analysis,
    analysisOrigem,
    warnings: Array.from(new Set(warnings)),
  };
}
