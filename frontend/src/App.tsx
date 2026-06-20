import { ArrowDown, ArrowRight, ArrowUp, Building2, FileSearch, Info, ShieldAlert } from "lucide-react";

import empresasMayJson from "../../data/2026-05/empresas.json";
import estabelecimentosMayJson from "../../data/2026-05/estabelecimentos.json";
import sociosMayJson from "../../data/2026-05/socios.json";
import simplesMayJson from "../../data/2026-05/simples.json";
import empresasJunJson from "../../data/2026-06/empresas.json";
import estabelecimentosJunJson from "../../data/2026-06/estabelecimentos.json";
import sociosJunJson from "../../data/2026-06/socios.json";
import simplesJunJson from "../../data/2026-06/simples.json";
import cnaesJson from "../../data/dominios/cnaes.json";
import motivosJson from "../../data/dominios/motivos.json";
import municipiosJson from "../../data/dominios/municipios.json";
import naturezasJson from "../../data/dominios/naturezas.json";
import qualificacoesJson from "../../data/dominios/qualificacoes.json";
import contratantesJson from "../../data/contratantes.json";
import sancoesJson from "../../data/plataforma/sancoes.json";
import sinaisJson from "../../data/plataforma/sinais_plataforma.json";
import scoresJson from "../../data/derived/scores.json";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useMemo, useState } from "react";

type Empresa = {
  cnpj_basico: string;
  razao_social: string;
  natureza_juridica: string;
  qualificacao_responsavel: string;
  capital_social: string;
  porte_empresa: string;
  ente_federativo_responsavel: string;
};

type Estabelecimento = {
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

type Socio = {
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

type Simples = {
  cnpj_basico: string;
  opcao_pelo_simples: string;
  data_opcao_simples: string;
  data_exclusao_simples: string;
  opcao_pelo_mei: string;
  data_opcao_mei: string;
  data_exclusao_mei: string;
};

type Dominio = {
  codigo: string;
  descricao: string;
};

type Origem = "MOCK" | "PUBLICO";

type PlataformaValor = {
  valor: number;
  origem: Origem;
};

type SinalPlataforma = {
  cnpj_basico: string;
  numero_contratantes_ecossistema: PlataformaValor;
  indice_aderencia: PlataformaValor;
  indice_conformidade: PlataformaValor;
};

type SancaoItem = {
  presente: boolean;
  detalhe: string | null;
  data_referencia: string;
  origem: Origem;
};

type Sancoes = {
  cnpj_basico: string;
  ceis: SancaoItem;
  cnep: SancaoItem;
  cepim: SancaoItem;
};

type ScoreRow = {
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

type Contratante = Empresa & {
  setor: string;
  fornecedores_contratados: string[];
};

type Fornecedor = {
  empresa: Empresa;
  estabelecimento: Estabelecimento;
  estabelecimentos: Estabelecimento[];
  sociosMay: Socio[];
  sociosJun: Socio[];
  simplesMay: Simples;
  simplesJun: Simples;
  scoreMay: ScoreRow;
  scoreJun: ScoreRow;
  sinais: SinalPlataforma;
  sancoes: Sancoes;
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
const contratantes = contratantesJson as Contratante[];
const sancoes = sancoesJson as Sancoes[];
const sinais = sinaisJson as SinalPlataforma[];
const scores = scoresJson as ScoreRow[];

const situacoes: Record<string, string> = {
  "02": "Ativa",
  "03": "Suspensa",
  "04": "Inapta",
  "08": "Baixada",
};

const portes: Record<string, string> = {
  "00": "Não informado",
  "01": "ME",
  "03": "EPP",
  "05": "Demais",
};

const eixoLabels: Record<string, string> = {
  situacao_cadastral: "Situação cadastral",
  quadro_societario: "Quadro societário",
  fiscal: "Fiscal",
  juridico: "Jurídico",
  capacidade_operacional: "Capacidade operacional",
};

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

function capitalToNumber(value: string) {
  return Number(value.replace(".", "").replace(",", "."));
}

function formatCurrency(value: string) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(capitalToNumber(value));
}

function formatDate(value: string) {
  if (!value || value === "00000000") {
    return "Vazio";
  }
  return `${value.slice(6, 8)}/${value.slice(4, 6)}/${value.slice(0, 4)}`;
}

function formatCnpj(estabelecimento: Estabelecimento) {
  const base = estabelecimento.cnpj_basico;
  return `${base.slice(0, 2)}.${base.slice(2, 5)}.${base.slice(5, 8)}/${estabelecimento.cnpj_ordem}-${estabelecimento.cnpj_dv}`;
}

function riscoLabel(faixa: ScoreRow["faixa_risco"]) {
  return faixa === "baixo" ? "Baixo risco" : faixa === "medio" ? "Risco médio" : "Alto risco";
}

function riskBadgeClass(score: number) {
  if (score >= 75) {
    return "border-emerald-200 bg-emerald-50 text-emerald-800";
  }
  if (score >= 50) {
    return "border-amber-200 bg-amber-50 text-amber-800";
  }
  return "border-red-200 bg-red-50 text-red-800";
}

function progressClass(score: number) {
  if (score >= 75) {
    return "bg-emerald-600";
  }
  if (score >= 50) {
    return "bg-amber-500";
  }
  return "bg-red-600";
}

function situacaoBadgeClass(situacao: string) {
  if (situacao === "02") {
    return "border-emerald-200 bg-emerald-50 text-emerald-800";
  }
  if (situacao === "03") {
    return "border-amber-200 bg-amber-50 text-amber-800";
  }
  return "border-red-200 bg-red-50 text-red-800";
}

function originText(origin: Origem) {
  return origin === "PUBLICO" ? "PÚBLICO" : "MOCK";
}

function OriginBadge({ origin }: { origin: Origem }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge
          variant="outline"
          className={cn(
            "cursor-help",
            origin === "PUBLICO"
              ? "border-sky-200 bg-sky-50 text-sky-800"
              : "border-violet-200 bg-violet-50 text-violet-800",
          )}
        >
          {originText(origin)}
        </Badge>
      </TooltipTrigger>
      <TooltipContent>
        {origin === "PUBLICO" ? "Espelho mockado do schema da Receita Federal" : "Sinal mockado da plataforma"}
      </TooltipContent>
    </Tooltip>
  );
}

function Delta({ value }: { value: number | null }) {
  if (value === null || value === 0) {
    return (
      <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
        <ArrowRight className="h-4 w-4" />
        0
      </span>
    );
  }
  const positive = value > 0;
  const Icon = positive ? ArrowUp : ArrowDown;
  return (
    <span className={cn("inline-flex items-center gap-1 text-sm font-medium", positive ? "text-emerald-700" : "text-red-700")}>
      <Icon className="h-4 w-4" />
      {positive ? "+" : ""}
      {value}
    </span>
  );
}

function App() {
  const [selected, setSelected] = useState<Fornecedor | null>(null);

  const dominioMaps = useMemo(
    () => ({
      cnaes: toMap(cnaes),
      motivos: toMap(motivos),
      municipios: toMap(municipios),
      naturezas: toMap(naturezas),
      qualificacoes: toMap(qualificacoes),
    }),
    [],
  );

  const fornecedores = useMemo<Fornecedor[]>(() => {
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
        const estabelecimentos = estabsJunByCnpj[empresa.cnpj_basico];
        const estabelecimento = estabelecimentos.find((row) => row.identificador_matriz_filial === "1");
        const scoreMay = scoreMayByCnpj.get(empresa.cnpj_basico);
        const scoreJun = scoreJunByCnpj.get(empresa.cnpj_basico);
        const simplesMayRow = simplesMayByCnpj.get(empresa.cnpj_basico);
        const simplesJunRow = simplesJunByCnpj.get(empresa.cnpj_basico);
        const sinaisRow = sinaisByCnpj.get(empresa.cnpj_basico);
        const sancoesRow = sancoesByCnpj.get(empresa.cnpj_basico);
        if (!estabelecimento || !scoreMay || !scoreJun || !simplesMayRow || !simplesJunRow || !sinaisRow || !sancoesRow) {
          throw new Error(`Dados incompletos para ${empresa.cnpj_basico}`);
        }
        return {
          empresa,
          estabelecimento,
          estabelecimentos,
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
  }, []);

  const fornecedoresByCnpj = useMemo(() => new Map(fornecedores.map((fornecedor) => [fornecedor.empresa.cnpj_basico, fornecedor])), [fornecedores]);

  const resumo = useMemo(() => {
    const scoreMedio = Math.round(fornecedores.reduce((sum, row) => sum + row.scoreJun.score_geral, 0) / fornecedores.length);
    const comSancao = fornecedores.filter((row) => row.sancoes.ceis.presente || row.sancoes.cnep.presente || row.sancoes.cepim.presente).length;
    const mudancas = fornecedores.filter((row) => row.scoreJun.delta_maio_junho !== null && row.scoreJun.delta_maio_junho !== 0).length;
    const altoRisco = fornecedores.filter((row) => row.scoreJun.faixa_risco === "alto").length;
    return { scoreMedio, comSancao, mudancas, altoRisco };
  }, [fornecedores]);

  return (
    <TooltipProvider delayDuration={150}>
      <main className="min-h-screen bg-[#f7f8fa]">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 md:px-8">
          <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="border-slate-200 bg-white text-slate-700">
                  Junho/2026
                </Badge>
                <OriginBadge origin="PUBLICO" />
                <OriginBadge origin="MOCK" />
              </div>
              <div>
                <h1 className="text-2xl font-semibold tracking-normal text-slate-950 md:text-3xl">
                  Score de conformidade de fornecedores
                </h1>
                <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
                  Base demonstrativa com snapshots RF mockados, sinais de plataforma e score auditável por eixo.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
              <Badge variant="secondary">{fornecedores.length} fornecedores</Badge>
              <Badge variant="secondary">{contratantes.length} contratantes</Badge>
              <Badge variant="secondary">2 snapshots</Badge>
            </div>
          </header>

          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground">
                  <FileSearch className="h-4 w-4" />
                  Score médio
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-semibold">{resumo.scoreMedio}</div>
                <Progress value={resumo.scoreMedio} indicatorClassName={progressClass(resumo.scoreMedio)} className="mt-3" />
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground">
                  <ShieldAlert className="h-4 w-4" />
                  Sanções
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-semibold">{resumo.comSancao}</div>
                <div className="mt-3 text-sm text-muted-foreground">CEIS, CNEP ou CEPIM</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground">
                  <ArrowDown className="h-4 w-4" />
                  Mudanças
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-semibold">{resumo.mudancas}</div>
                <div className="mt-3 text-sm text-muted-foreground">Delta maio→junho</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Building2 className="h-4 w-4" />
                  Alto risco
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-semibold">{resumo.altoRisco}</div>
                <div className="mt-3 text-sm text-muted-foreground">Score abaixo de 50</div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="fornecedores">
            <TabsList>
              <TabsTrigger value="fornecedores">Fornecedores</TabsTrigger>
              <TabsTrigger value="contratantes">Contratantes</TabsTrigger>
            </TabsList>

            <TabsContent value="fornecedores">
              <Card>
                <CardHeader>
                  <CardTitle>Fornecedores</CardTitle>
                </CardHeader>
                <CardContent className="px-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="pl-6">Fornecedor</TableHead>
                        <TableHead>CNAE</TableHead>
                        <TableHead>Situação</TableHead>
                        <TableHead>Score</TableHead>
                        <TableHead>Delta</TableHead>
                        <TableHead>Aderência</TableHead>
                        <TableHead>Conformidade</TableHead>
                        <TableHead>Sanções</TableHead>
                        <TableHead className="pr-6 text-right">Detalhe</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {fornecedores.map((fornecedor) => (
                        <TableRow key={fornecedor.empresa.cnpj_basico}>
                          <TableCell className="pl-6">
                            <div className="font-medium text-slate-950">{fornecedor.empresa.razao_social}</div>
                            <div className="mt-1 text-xs text-muted-foreground">{formatCnpj(fornecedor.estabelecimento)}</div>
                          </TableCell>
                          <TableCell className="max-w-[220px]">
                            <div className="truncate text-sm">{dominioMaps.cnaes.get(fornecedor.estabelecimento.cnae_fiscal_principal)}</div>
                            <div className="mt-1 flex items-center gap-2">
                              <Badge variant="outline">{fornecedor.estabelecimento.cnae_fiscal_principal}</Badge>
                              <OriginBadge origin="PUBLICO" />
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-2">
                              <Badge variant="outline" className={situacaoBadgeClass(fornecedor.estabelecimento.situacao_cadastral)}>
                                {situacoes[fornecedor.estabelecimento.situacao_cadastral]}
                              </Badge>
                              <OriginBadge origin="PUBLICO" />
                            </div>
                          </TableCell>
                          <TableCell className="min-w-[170px]">
                            <div className="mb-2 flex items-center justify-between gap-3">
                              <span className="font-semibold">{fornecedor.scoreJun.score_geral}</span>
                              <Badge variant="outline" className={riskBadgeClass(fornecedor.scoreJun.score_geral)}>
                                {riscoLabel(fornecedor.scoreJun.faixa_risco)}
                              </Badge>
                            </div>
                            <Progress value={fornecedor.scoreJun.score_geral} indicatorClassName={progressClass(fornecedor.scoreJun.score_geral)} />
                          </TableCell>
                          <TableCell>
                            <Delta value={fornecedor.scoreJun.delta_maio_junho} />
                          </TableCell>
                          <TableCell className="min-w-[130px]">
                            <div className="mb-2 flex items-center justify-between">
                              <span>{fornecedor.sinais.indice_aderencia.valor}</span>
                              <OriginBadge origin={fornecedor.sinais.indice_aderencia.origem} />
                            </div>
                            <Progress
                              value={fornecedor.sinais.indice_aderencia.valor}
                              indicatorClassName={progressClass(fornecedor.sinais.indice_aderencia.valor)}
                            />
                          </TableCell>
                          <TableCell className="min-w-[130px]">
                            <div className="mb-2 flex items-center justify-between">
                              <span>{fornecedor.sinais.indice_conformidade.valor}</span>
                              <OriginBadge origin={fornecedor.sinais.indice_conformidade.origem} />
                            </div>
                            <Progress
                              value={fornecedor.sinais.indice_conformidade.valor}
                              indicatorClassName={progressClass(fornecedor.sinais.indice_conformidade.valor)}
                            />
                          </TableCell>
                          <TableCell>
                            <SanctionBadges sancoes={fornecedor.sancoes} />
                          </TableCell>
                          <TableCell className="pr-6 text-right">
                            <Button variant="outline" size="sm" onClick={() => setSelected(fornecedor)}>
                              <Info className="h-4 w-4" />
                              Abrir
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="contratantes">
              <ContractorsView
                fornecedores={fornecedores}
                fornecedoresByCnpj={fornecedoresByCnpj}
                cnaes={dominioMaps.cnaes}
                onOpenFornecedor={setSelected}
              />
            </TabsContent>
          </Tabs>
        </div>

        <FornecedorDialog
          fornecedor={selected}
          onOpenChange={(open) => {
            if (!open) setSelected(null);
          }}
          dominios={dominioMaps}
        />
      </main>
    </TooltipProvider>
  );
}

function SanctionBadges({ sancoes }: { sancoes: Sancoes }) {
  const keys: Array<keyof Pick<Sancoes, "ceis" | "cnep" | "cepim">> = ["ceis", "cnep", "cepim"];
  return (
    <div className="flex flex-wrap gap-1.5">
      {keys.map((key) => (
        <Tooltip key={key}>
          <TooltipTrigger asChild>
            <Badge
              variant="outline"
              className={cn(
                "cursor-help uppercase",
                sancoes[key].presente
                  ? "border-red-200 bg-red-50 text-red-800"
                  : "border-slate-200 bg-slate-50 text-slate-600",
              )}
            >
              {key}
            </Badge>
          </TooltipTrigger>
          <TooltipContent>{sancoes[key].presente ? sancoes[key].detalhe : "Ausência marcada explicitamente"}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}

function ContractorsView({
  fornecedores,
  fornecedoresByCnpj,
  cnaes,
  onOpenFornecedor,
}: {
  fornecedores: Fornecedor[];
  fornecedoresByCnpj: Map<string, Fornecedor>;
  cnaes: Map<string, string>;
  onOpenFornecedor: (fornecedor: Fornecedor) => void;
}) {
  function alternativesFor(contratante: Contratante) {
    const current = contratante.fornecedores_contratados
      .map((cnpj) => fornecedoresByCnpj.get(cnpj))
      .filter((item): item is Fornecedor => Boolean(item));
    const currentCnaes = new Set(current.map((item) => item.estabelecimento.cnae_fiscal_principal));
    const contracted = new Set(contratante.fornecedores_contratados);
    const sameCnae = fornecedores.filter(
      (item) => !contracted.has(item.empresa.cnpj_basico) && currentCnaes.has(item.estabelecimento.cnae_fiscal_principal),
    );
    const fallback = fornecedores.filter((item) => !contracted.has(item.empresa.cnpj_basico));
    return [...sameCnae, ...fallback.filter((item) => !sameCnae.includes(item))]
      .sort((a, b) => b.scoreJun.score_geral - a.scoreJun.score_geral)
      .slice(0, 3);
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Contratantes</CardTitle>
        </CardHeader>
        <CardContent className="px-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Contratante</TableHead>
                <TableHead>Setor</TableHead>
                <TableHead>Porte</TableHead>
                <TableHead>Capital social</TableHead>
                <TableHead>Fornecedores atuais</TableHead>
                <TableHead className="pr-6">Score médio da carteira</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {contratantes.map((contratante) => {
                const current = contratante.fornecedores_contratados
                  .map((cnpj) => fornecedoresByCnpj.get(cnpj))
                  .filter((item): item is Fornecedor => Boolean(item));
                const avg = Math.round(current.reduce((sum, item) => sum + item.scoreJun.score_geral, 0) / current.length);
                return (
                  <TableRow key={contratante.cnpj_basico}>
                    <TableCell className="pl-6 font-medium text-slate-950">{contratante.razao_social}</TableCell>
                    <TableCell>{contratante.setor}</TableCell>
                    <TableCell>{portes[contratante.porte_empresa]}</TableCell>
                    <TableCell>{formatCurrency(contratante.capital_social)}</TableCell>
                    <TableCell>{current.length}</TableCell>
                    <TableCell className="pr-6">
                      <div className="flex max-w-[220px] items-center gap-3">
                        <span className="w-8 font-semibold">{avg}</span>
                        <Progress value={avg} indicatorClassName={progressClass(avg)} />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {contratantes.map((contratante) => {
          const current = contratante.fornecedores_contratados
            .map((cnpj) => fornecedoresByCnpj.get(cnpj))
            .filter((item): item is Fornecedor => Boolean(item));
          const alternatives = alternativesFor(contratante);
          return (
            <Card key={contratante.cnpj_basico}>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <CardTitle>{contratante.razao_social}</CardTitle>
                  <Badge variant="secondary">{contratante.setor}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <div>
                  <div className="mb-2 text-xs font-medium uppercase text-muted-foreground">Fornecedor atual</div>
                  <div className="grid gap-2">
                    {current.map((fornecedor) => (
                      <FornecedorMiniRow key={fornecedor.empresa.cnpj_basico} fornecedor={fornecedor} cnaes={cnaes} onOpen={onOpenFornecedor} />
                    ))}
                  </div>
                </div>
                <Separator />
                <div>
                  <div className="mb-2 text-xs font-medium uppercase text-muted-foreground">Alternativas</div>
                  <div className="grid gap-2">
                    {alternatives.map((fornecedor) => (
                      <FornecedorMiniRow key={fornecedor.empresa.cnpj_basico} fornecedor={fornecedor} cnaes={cnaes} onOpen={onOpenFornecedor} />
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function FornecedorMiniRow({
  fornecedor,
  cnaes,
  onOpen,
}: {
  fornecedor: Fornecedor;
  cnaes: Map<string, string>;
  onOpen: (fornecedor: Fornecedor) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-md border bg-white px-3 py-2">
      <div className="min-w-0">
        <div className="truncate text-sm font-medium">{fornecedor.empresa.razao_social}</div>
        <div className="truncate text-xs text-muted-foreground">{cnaes.get(fornecedor.estabelecimento.cnae_fiscal_principal)}</div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Badge variant="outline" className={riskBadgeClass(fornecedor.scoreJun.score_geral)}>
          {fornecedor.scoreJun.score_geral}
        </Badge>
        <Button variant="ghost" size="icon" onClick={() => onOpen(fornecedor)} aria-label={`Abrir ${fornecedor.empresa.razao_social}`}>
          <Info className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function FornecedorDialog({
  fornecedor,
  onOpenChange,
  dominios,
}: {
  fornecedor: Fornecedor | null;
  onOpenChange: (open: boolean) => void;
  dominios: {
    cnaes: Map<string, string>;
    motivos: Map<string, string>;
    municipios: Map<string, string>;
    naturezas: Map<string, string>;
    qualificacoes: Map<string, string>;
  };
}) {
  return (
    <Dialog open={Boolean(fornecedor)} onOpenChange={onOpenChange}>
      <DialogContent>
        {fornecedor && (
          <>
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-2 pr-8">
                <Badge variant="outline" className={riskBadgeClass(fornecedor.scoreJun.score_geral)}>
                  {riscoLabel(fornecedor.scoreJun.faixa_risco)}
                </Badge>
                <Badge variant="outline" className={situacaoBadgeClass(fornecedor.estabelecimento.situacao_cadastral)}>
                  {situacoes[fornecedor.estabelecimento.situacao_cadastral]}
                </Badge>
                <Delta value={fornecedor.scoreJun.delta_maio_junho} />
              </div>
              <DialogTitle>{fornecedor.empresa.razao_social}</DialogTitle>
              <DialogDescription>
                {formatCnpj(fornecedor.estabelecimento)} · {dominios.municipios.get(fornecedor.estabelecimento.municipio)}-
                {fornecedor.estabelecimento.uf}
              </DialogDescription>
            </DialogHeader>
            <ScrollArea className="max-h-[72vh]">
              <div className="grid gap-6 p-6 pt-3">
                <div className="grid gap-4 md:grid-cols-[1.1fr_0.9fr]">
                  <div className="space-y-4">
                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <div className="text-sm font-medium">Score geral</div>
                        <div className="text-2xl font-semibold">{fornecedor.scoreJun.score_geral}</div>
                      </div>
                      <Progress value={fornecedor.scoreJun.score_geral} indicatorClassName={progressClass(fornecedor.scoreJun.score_geral)} />
                    </div>
                    <div className="grid gap-3">
                      {Object.entries(fornecedor.scoreJun.eixos).map(([eixo, eixoScore]) => (
                        <div key={eixo} className="rounded-md border bg-white p-3">
                          <div className="mb-2 flex items-center justify-between gap-3">
                            <div>
                              <div className="text-sm font-medium">{eixoLabels[eixo]}</div>
                              <div className="text-xs text-muted-foreground">Peso {(eixoScore.peso * 100).toFixed(0)}%</div>
                            </div>
                            <div className="text-sm font-semibold">{eixoScore.score}</div>
                          </div>
                          <Progress value={eixoScore.score} indicatorClassName={progressClass(eixoScore.score)} />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="rounded-md border bg-white p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <div className="text-sm font-medium">Sinais</div>
                        <OriginBadge origin="MOCK" />
                      </div>
                      <SignalRow label="Contratantes no ecossistema" value={fornecedor.sinais.numero_contratantes_ecossistema.valor} origin="MOCK" />
                      <SignalProgress label="Aderência" metric={fornecedor.sinais.indice_aderencia} />
                      <SignalProgress label="Conformidade" metric={fornecedor.sinais.indice_conformidade} />
                    </div>

                    <div className="rounded-md border bg-white p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <div className="text-sm font-medium">Receita Federal</div>
                        <OriginBadge origin="PUBLICO" />
                      </div>
                      <KeyValue label="CNAE principal" value={`${fornecedor.estabelecimento.cnae_fiscal_principal} · ${dominios.cnaes.get(fornecedor.estabelecimento.cnae_fiscal_principal)}`} />
                      <KeyValue label="Natureza jurídica" value={`${fornecedor.empresa.natureza_juridica} · ${dominios.naturezas.get(fornecedor.empresa.natureza_juridica)}`} />
                      <KeyValue label="Porte" value={portes[fornecedor.empresa.porte_empresa]} />
                      <KeyValue label="Capital social" value={formatCurrency(fornecedor.empresa.capital_social)} />
                      <KeyValue label="Data início" value={formatDate(fornecedor.estabelecimento.data_inicio_atividade)} />
                      <KeyValue
                        label="Motivo situação"
                        value={`${fornecedor.estabelecimento.motivo_situacao_cadastral} · ${dominios.motivos.get(fornecedor.estabelecimento.motivo_situacao_cadastral)}`}
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-md border bg-white p-4">
                    <div className="mb-3 text-sm font-medium">Quadro societário</div>
                    <KeyValue label="Sócios maio/2026" value={String(fornecedor.sociosMay.length)} />
                    <KeyValue label="Sócios junho/2026" value={String(fornecedor.sociosJun.length)} />
                    <div className="mt-3 grid gap-2">
                      {fornecedor.sociosJun.map((socio) => (
                        <div key={`${socio.nome_socio_razao_social}-${socio.data_entrada_sociedade}`} className="rounded-md bg-slate-50 p-2">
                          <div className="text-sm font-medium">{socio.nome_socio_razao_social}</div>
                          <div className="text-xs text-muted-foreground">
                            {socio.identificador_socio} · {dominios.qualificacoes.get(socio.qualificacao_socio)} · entrada{" "}
                            {formatDate(socio.data_entrada_sociedade)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-md border bg-white p-4">
                    <div className="mb-3 text-sm font-medium">Fiscal e sanções</div>
                    <KeyValue label="Simples maio/2026" value={fornecedor.simplesMay.opcao_pelo_simples} />
                    <KeyValue label="Simples junho/2026" value={fornecedor.simplesJun.opcao_pelo_simples} />
                    <KeyValue label="Exclusão Simples" value={formatDate(fornecedor.simplesJun.data_exclusao_simples)} />
                    <div className="mt-4">
                      <SanctionBadges sancoes={fornecedor.sancoes} />
                    </div>
                  </div>
                </div>

                <div className="rounded-md border bg-white p-4">
                  <div className="mb-3 text-sm font-medium">Penalizações</div>
                  {fornecedor.scoreJun.penalidades.length ? (
                    <div className="grid gap-2">
                      {fornecedor.scoreJun.penalidades.map((item, index) => (
                        <div key={`${item.eixo}-${item.motivo}-${index}`} className="grid gap-1 rounded-md bg-slate-50 p-3 md:grid-cols-[180px_1fr_80px] md:items-center">
                          <div className="text-xs font-medium uppercase text-muted-foreground">{eixoLabels[item.eixo]}</div>
                          <div className="text-sm">{item.motivo}</div>
                          <div className="text-sm font-semibold text-red-700">{item.impacto}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-sm text-muted-foreground">Sem penalizações no snapshot de junho/2026.</div>
                  )}
                </div>
              </div>
            </ScrollArea>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function SignalRow({ label, value, origin }: { label: string; value: number; origin: Origem }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b py-2 last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="flex items-center gap-2 text-sm font-medium">
        {value}
        <OriginBadge origin={origin} />
      </span>
    </div>
  );
}

function SignalProgress({ label, metric }: { label: string; metric: PlataformaValor }) {
  return (
    <div className="border-b py-3 last:border-0">
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="flex items-center gap-2 text-sm font-medium">
          {metric.valor}
          <OriginBadge origin={metric.origem} />
        </span>
      </div>
      <Progress value={metric.valor} indicatorClassName={progressClass(metric.valor)} />
    </div>
  );
}

function KeyValue({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b py-2 last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="max-w-[65%] text-right text-sm font-medium">{value}</span>
    </div>
  );
}

export default App;
