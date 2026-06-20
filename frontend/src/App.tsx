import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Building2,
  CheckCircle2,
  CircleAlert,
  FileSearch,
  Info,
  Loader2,
  MapPin,
  Search,
  ShieldAlert,
  Sparkles,
  Users,
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import {
  contratantes,
  contratantesDoFornecedor,
  dominios,
  eixoLabels,
  fornecedoresData,
  formatCnpj,
  formatCurrency,
  formatDate,
  getFornecedorByCnpj,
  getMudancasRelevantes,
  portes,
  riscoLabel,
  runSupplierMatch,
  situacoes,
  type Contratante,
  type Fornecedor,
  type MatchCandidate,
  type MatchRunResult,
  type Origem,
  type Sancoes,
} from "@/lib/match";

type Route =
  | { page: "home" }
  | { page: "match" }
  | { page: "fornecedor"; cnpjBasico: string };

function parseRoute(pathname: string): Route {
  const fornecedorMatch = pathname.match(/^\/fornecedores\/([^/]+)$/);
  if (fornecedorMatch) {
    return { page: "fornecedor", cnpjBasico: fornecedorMatch[1] };
  }

  if (pathname === "/match") {
    return { page: "match" };
  }

  return { page: "home" };
}

function progressClass(score: number) {
  if (score >= 75) return "bg-emerald-600";
  if (score >= 50) return "bg-amber-500";
  return "bg-red-600";
}

function riskBadgeClass(score: number) {
  if (score >= 75) return "border-emerald-200 bg-emerald-50 text-emerald-800";
  if (score >= 50) return "border-amber-200 bg-amber-50 text-amber-800";
  return "border-red-200 bg-red-50 text-red-800";
}

function localScoreBadgeClass(score: number) {
  if (score >= 80) return "border-emerald-200 bg-emerald-50 text-emerald-800";
  if (score >= 70) return "border-sky-200 bg-sky-50 text-sky-800";
  if (score >= 50) return "border-amber-200 bg-amber-50 text-amber-800";
  return "border-red-200 bg-red-50 text-red-800";
}

function situacaoBadgeClass(situacao: string) {
  if (situacao === "02") return "border-emerald-200 bg-emerald-50 text-emerald-800";
  if (situacao === "03") return "border-amber-200 bg-amber-50 text-amber-800";
  return "border-red-200 bg-red-50 text-red-800";
}

function originText(origin: Origem) {
  return origin === "PUBLICO" ? "Oficial" : "Plataforma";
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
        {origin === "PUBLICO"
          ? "Dado de origem cadastral ou oficial"
          : "Indicador interno da plataforma wehandle"}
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
  const [pathname, setPathname] = useState(window.location.pathname);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const route = parseRoute(pathname);

  function navigate(to: string) {
    window.history.pushState(null, "", to);
    setPathname(to);
  }

  return (
    <TooltipProvider delayDuration={150}>
      <main className="min-h-screen bg-[#f7f8fa]">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 md:px-8">
          <AppHeader route={route} navigate={navigate} />
          {route.page === "home" && <DashboardPage navigate={navigate} />}
          {route.page === "match" && <MatchPage navigate={navigate} />}
          {route.page === "fornecedor" && <FornecedorDetailPage cnpjBasico={route.cnpjBasico} navigate={navigate} />}
        </div>
      </main>
    </TooltipProvider>
  );
}

function AppHeader({ route, navigate }: { route: Route; navigate: (to: string) => void }) {
  return (
    <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="space-y-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-normal text-slate-950 md:text-3xl">
            wehandle fornecedores
          </h1>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button variant={route.page === "home" ? "default" : "outline"} onClick={() => navigate("/")}>
          <Building2 className="h-4 w-4" />
          Visao geral
        </Button>
        <Button variant={route.page === "match" ? "default" : "outline"} onClick={() => navigate("/match")}>
          <Search className="h-4 w-4" />
          Match
        </Button>
      </div>
    </header>
  );
}

function DashboardPage({ navigate }: { navigate: (to: string) => void }) {
  const resumo = useMemo(() => {
    const scoreMedio = Math.round(fornecedoresData.reduce((sum, row) => sum + row.scoreJun.score_geral, 0) / fornecedoresData.length);
    const comSancao = fornecedoresData.filter((row) => row.sancoes.ceis.presente || row.sancoes.cnep.presente || row.sancoes.cepim.presente).length;
    const mudancas = fornecedoresData.filter((row) => getMudancasRelevantes(row)[0] !== "Sem mudanca relevante entre maio e junho nos campos monitorados.").length;
    const medioOuAltoRisco = fornecedoresData.filter((row) => row.scoreJun.faixa_risco !== "baixo").length;
    return { scoreMedio, comSancao, mudancas, medioOuAltoRisco };
  }, []);

  return (
    <>
      <div className="grid gap-4 md:grid-cols-4">
        <MetricCard icon={FileSearch} label="Score medio" value={resumo.scoreMedio} progress={resumo.scoreMedio} />
        <MetricCard icon={ShieldAlert} label="Sancoes" value={resumo.comSancao} note="CEIS, CNEP ou CEPIM" />
        <MetricCard icon={ArrowDown} label="Mudancas" value={resumo.mudancas} note="Maio para junho" />
        <MetricCard icon={Building2} label="Risco medio/alto" value={resumo.medioOuAltoRisco} note="Faixa do score geral" />
      </div>

      <Tabs defaultValue="fornecedores">
        <TabsList>
          <TabsTrigger value="fornecedores">Fornecedores</TabsTrigger>
          <TabsTrigger value="contratantes">Contratantes</TabsTrigger>
        </TabsList>

        <TabsContent value="fornecedores">
          <FornecedoresTable fornecedores={fornecedoresData} navigate={navigate} />
        </TabsContent>

        <TabsContent value="contratantes">
          <ContractorsView navigate={navigate} />
        </TabsContent>
      </Tabs>
    </>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  progress,
  note,
}: {
  icon: typeof FileSearch;
  label: string;
  value: number;
  progress?: number;
  note?: string;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground">
          <Icon className="h-4 w-4" />
          {label}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-semibold">{value}</div>
        {typeof progress === "number" ? (
          <Progress value={progress} indicatorClassName={progressClass(progress)} className="mt-3" />
        ) : (
          <div className="mt-3 text-sm text-muted-foreground">{note}</div>
        )}
      </CardContent>
    </Card>
  );
}

function FornecedoresTable({ fornecedores, navigate }: { fornecedores: Fornecedor[]; navigate: (to: string) => void }) {
  return (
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
              <TableHead>Situacao</TableHead>
              <TableHead>Score</TableHead>
              <TableHead>Delta</TableHead>
              <TableHead>Aderencia</TableHead>
              <TableHead>Conformidade</TableHead>
              <TableHead>Sancoes</TableHead>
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
                <TableCell className="max-w-[240px]">
                  <div className="truncate text-sm">{dominios.cnaes.get(fornecedor.estabelecimento.cnae_fiscal_principal)}</div>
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
                  <ScoreCell fornecedor={fornecedor} />
                </TableCell>
                <TableCell>
                  <Delta value={fornecedor.scoreJun.delta_maio_junho} />
                </TableCell>
                <TableCell className="min-w-[130px]">
                  <SignalProgress metric={fornecedor.sinais.indice_aderencia} />
                </TableCell>
                <TableCell className="min-w-[130px]">
                  <SignalProgress metric={fornecedor.sinais.indice_conformidade} />
                </TableCell>
                <TableCell>
                  <SanctionBadges sancoes={fornecedor.sancoes} />
                </TableCell>
                <TableCell className="pr-6 text-right">
                  <Button variant="outline" size="sm" onClick={() => navigate(`/fornecedores/${fornecedor.empresa.cnpj_basico}`)}>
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
  );
}

function ScoreCell({ fornecedor }: { fornecedor: Fornecedor }) {
  return (
    <>
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="font-semibold">{fornecedor.scoreJun.score_geral}</span>
        <Badge variant="outline" className={riskBadgeClass(fornecedor.scoreJun.score_geral)}>
          {riscoLabel(fornecedor.scoreJun.faixa_risco)}
        </Badge>
      </div>
      <Progress value={fornecedor.scoreJun.score_geral} indicatorClassName={progressClass(fornecedor.scoreJun.score_geral)} />
    </>
  );
}

function SignalProgress({ metric }: { metric: { valor: number; origem: Origem } }) {
  return (
    <>
      <div className="mb-2 flex items-center justify-between">
        <span>{metric.valor}</span>
        <OriginBadge origin={metric.origem} />
      </div>
      <Progress value={metric.valor} indicatorClassName={progressClass(metric.valor)} />
    </>
  );
}

function ContractorsView({ navigate }: { navigate: (to: string) => void }) {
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
                <TableHead className="pr-6">Score medio da carteira</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {contratantes.map((contratante) => {
                const current = contratante.fornecedores_contratados
                  .map((cnpj) => getFornecedorByCnpj(cnpj))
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
        {contratantes.map((contratante) => (
          <ContractorCard key={contratante.cnpj_basico} contratante={contratante} navigate={navigate} />
        ))}
      </div>
    </div>
  );
}

function ContractorCard({ contratante, navigate }: { contratante: Contratante; navigate: (to: string) => void }) {
  const current = contratante.fornecedores_contratados
    .map((cnpj) => getFornecedorByCnpj(cnpj))
    .filter((item): item is Fornecedor => Boolean(item));
  const currentCnaes = new Set(current.map((item) => item.estabelecimento.cnae_fiscal_principal));
  const contracted = new Set(contratante.fornecedores_contratados);
  const alternatives = fornecedoresData
    .filter((item) => !contracted.has(item.empresa.cnpj_basico))
    .sort((a, b) => {
      const aSame = currentCnaes.has(a.estabelecimento.cnae_fiscal_principal) ? 1 : 0;
      const bSame = currentCnaes.has(b.estabelecimento.cnae_fiscal_principal) ? 1 : 0;
      return bSame - aSame || b.scoreJun.score_geral - a.scoreJun.score_geral;
    })
    .slice(0, 3);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle>{contratante.razao_social}</CardTitle>
          <Badge variant="secondary">{contratante.setor}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div>
          <div className="mb-2 text-xs font-medium uppercase text-muted-foreground">Fornecedores atuais</div>
          <div className="grid gap-2">
            {current.map((fornecedor) => (
              <FornecedorMiniRow key={fornecedor.empresa.cnpj_basico} fornecedor={fornecedor} navigate={navigate} />
            ))}
          </div>
        </div>
        <Separator />
        <div>
          <div className="mb-2 text-xs font-medium uppercase text-muted-foreground">Alternativas por score/CNAE</div>
          <div className="grid gap-2">
            {alternatives.map((fornecedor) => (
              <FornecedorMiniRow key={fornecedor.empresa.cnpj_basico} fornecedor={fornecedor} navigate={navigate} />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function FornecedorMiniRow({ fornecedor, navigate }: { fornecedor: Fornecedor; navigate: (to: string) => void }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-md border bg-white px-3 py-2">
      <div className="min-w-0">
        <div className="truncate text-sm font-medium">{fornecedor.empresa.razao_social}</div>
        <div className="truncate text-xs text-muted-foreground">{dominios.cnaes.get(fornecedor.estabelecimento.cnae_fiscal_principal)}</div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Badge variant="outline" className={riskBadgeClass(fornecedor.scoreJun.score_geral)}>
          {fornecedor.scoreJun.score_geral}
        </Badge>
        <Button variant="ghost" size="icon" onClick={() => navigate(`/fornecedores/${fornecedor.empresa.cnpj_basico}`)} aria-label={`Abrir ${fornecedor.empresa.razao_social}`}>
          <Info className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function MatchPage({ navigate }: { navigate: (to: string) => void }) {
  const [query, setQuery] = useState("Busco prestador de servico que realize limpeza de edificios em altura, na regiao de Campinas");
  const [contratanteCnpj, setContratanteCnpj] = useState(contratantes[0].cnpj_basico);
  const [result, setResult] = useState<MatchRunResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!query.trim()) {
      setError("Descreva o servico buscado para rodar o match.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const run = await runSupplierMatch(query.trim(), contratanteCnpj);
      setResult(run);
    } catch {
      setError("Nao foi possivel executar o match agora.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5" />
                Match de fornecedores
              </CardTitle>
              <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
                A IA interpreta o texto livre; o ranking usa criterios locais auditaveis sobre os fornecedores cadastrados.
              </p>
            </div>
            <Badge variant="outline" className="w-fit border-slate-200 bg-white text-slate-700">
              gemini-2.5-flash
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4" onSubmit={handleSubmit}>
            <div className="grid gap-2">
              <label className="text-sm font-medium" htmlFor="contratante">
                Contratante
              </label>
              <select
                id="contratante"
                value={contratanteCnpj}
                onChange={(event) => setContratanteCnpj(event.target.value)}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
              >
                {contratantes.map((contratante) => (
                  <option key={contratante.cnpj_basico} value={contratante.cnpj_basico}>
                    {contratante.razao_social} - {contratante.setor}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-medium" htmlFor="query">
                Busca em texto livre
              </label>
              <textarea
                id="query"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="min-h-[110px] resize-y rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                placeholder="Ex.: Busco prestador para limpeza tecnica em altura na regiao de Campinas"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
                <CircleAlert className="h-4 w-4" />
                {error}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                Rodar match
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate("/")}>
                Voltar para lista
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {result && <MatchResults result={result} navigate={navigate} />}
    </div>
  );
}

function MatchResults({ result, navigate }: { result: MatchRunResult; navigate: (to: string) => void }) {
  const topRanking = result.ranking.slice(0, 8);

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Requisitos interpretados</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className={result.requisitosOrigem === "gemini" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-amber-200 bg-amber-50 text-amber-800"}>
                Interpretacao: {result.requisitosOrigem === "gemini" ? "Gemini" : "Fallback"}
              </Badge>
              <Badge variant="secondary">Risco {result.requisitos.nivel_risco_operacional}</Badge>
              <Badge variant="secondary">Porte minimo {result.requisitos.porte_minimo_sugerido}</Badge>
            </div>

            <KeyValue label="CNAEs alvo" value={result.requisitos.cnaes_alvo.length ? result.requisitos.cnaes_alvo.join(", ") : "Nao informado"} />
            <KeyValue label="Palavras-chave" value={result.requisitos.palavras_chave.length ? result.requisitos.palavras_chave.join(", ") : "Nao informado"} />
            <KeyValue
              label="Regiao"
              value={[result.requisitos.regiao.cidade, result.requisitos.regiao.uf].filter(Boolean).join(" - ") || "Nao informada"}
            />
            <KeyValue label="Justificativa" value={result.requisitos.justificativa_curta} />

            {result.warnings.length > 0 && (
              <div className="grid gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                {result.warnings.map((warning) => (
                  <div key={warning} className="flex gap-2">
                    <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{warning}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardTitle>Analise dos matches</CardTitle>
              <Badge variant="outline" className={result.analysisOrigem === "gemini" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-amber-200 bg-amber-50 text-amber-800"}>
                {result.analysisOrigem === "gemini" ? "Gemini" : "Analise local"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm leading-6 text-slate-700">{result.analysis.analise_match}</p>
            <Separator />
            <p className="text-sm text-muted-foreground">{result.analysis.observacao_decisao}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle>Matches selecionados</CardTitle>
            <Badge variant="secondary">{result.matches.length} de 3 possiveis</Badge>
          </div>
        </CardHeader>
        <CardContent>
          {result.matches.length ? (
            <div className="grid gap-4 lg:grid-cols-3">
              {result.matches.map((candidate, index) => (
                <MatchCard
                  key={candidate.fornecedor.empresa.cnpj_basico}
                  candidate={candidate}
                  review={result.analysis.reviews.find((review) => review.fornecedor === candidate.fornecedor.empresa.razao_social)}
                  index={index}
                  navigate={navigate}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-md border bg-slate-50 p-4 text-sm text-muted-foreground">
              Nenhum candidato passou do limiar minimo de score local. Revise escopo, regiao ou nivel de risco operacional.
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ranking auditavel</CardTitle>
        </CardHeader>
        <CardContent className="px-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Fornecedor</TableHead>
                <TableHead>Score local</TableHead>
                <TableHead>Aderencia</TableHead>
                <TableHead>Geo</TableHead>
                <TableHead>Capacidade</TableHead>
                <TableHead>Contexto</TableHead>
                <TableHead className="pr-6 text-right">Detalhe</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topRanking.map((candidate) => (
                <TableRow key={candidate.fornecedor.empresa.cnpj_basico}>
                  <TableCell className="pl-6">
                    <div className="font-medium text-slate-950">{candidate.fornecedor.empresa.razao_social}</div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {dominios.cnaes.get(candidate.fornecedor.estabelecimento.cnae_fiscal_principal)}
                    </div>
                    {candidate.motivo_eliminacao && <div className="mt-1 text-xs font-medium text-red-700">{candidate.motivo_eliminacao}</div>}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={localScoreBadgeClass(candidate.score_local)}>
                      {candidate.score_local}
                    </Badge>
                  </TableCell>
                  <TableCell>{candidate.fatores.aderencia_atividade.score}</TableCell>
                  <TableCell>{candidate.fatores.fit_geografico.score}</TableCell>
                  <TableCell>{candidate.fatores.fit_capacidade.score}</TableCell>
                  <TableCell>{candidate.fatores.penalidades_contextuais.score ? `-${candidate.fatores.penalidades_contextuais.score}` : "0"}</TableCell>
                  <TableCell className="pr-6 text-right">
                    <Button variant="outline" size="sm" onClick={() => navigate(`/fornecedores/${candidate.fornecedor.empresa.cnpj_basico}`)}>
                      Abrir
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function MatchCard({
  candidate,
  review,
  index,
  navigate,
}: {
  candidate: MatchCandidate;
  review?: MatchRunResult["analysis"]["reviews"][number];
  index: number;
  navigate: (to: string) => void;
}) {
  const fornecedor = candidate.fornecedor;

  return (
    <div className="flex min-h-full flex-col gap-4 rounded-md border bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Badge variant="secondary">#{index + 1}</Badge>
          <h3 className="mt-3 text-base font-semibold leading-snug text-slate-950">{fornecedor.empresa.razao_social}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{fornecedor.estabelecimento.nome_fantasia}</p>
        </div>
        <Badge variant="outline" className={localScoreBadgeClass(candidate.score_local)}>
          {candidate.score_local}
        </Badge>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between text-sm">
          <span>Score local</span>
          <span className="font-medium">{candidate.score_local}/100</span>
        </div>
        <Progress value={candidate.score_local} indicatorClassName={progressClass(candidate.score_local)} />
      </div>

      <div className="grid gap-2 text-sm">
        <FactorLine label="Atividade" value={candidate.fatores.aderencia_atividade.score} />
        <FactorLine label="Regiao" value={candidate.fatores.fit_geografico.score} />
        <FactorLine label="Capacidade" value={candidate.fatores.fit_capacidade.score} />
        <FactorLine label="Score geral" value={candidate.fatores.score_geral.score} />
      </div>

      <div className="grid gap-2 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4" />
          {dominios.municipios.get(fornecedor.estabelecimento.municipio)} - {fornecedor.estabelecimento.uf}
        </div>
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4" />
          {candidate.prova_social.contratantes_ecossistema} contratante(s) no ecossistema
        </div>
        {candidate.prova_social.relacao_com_contratante && (
          <div className="flex items-center gap-2 text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            Ja contratado pela empresa selecionada
          </div>
        )}
      </div>

      {review && (
        <div className="grid gap-2 rounded-md bg-slate-50 p-3 text-sm">
          <div className="font-medium text-slate-800">Review</div>
          <p className="text-muted-foreground">{review.resumo_risco}</p>
          <p className="text-muted-foreground">{review.adequacao_ao_servico}</p>
        </div>
      )}

      <Button className="mt-auto" variant="outline" onClick={() => navigate(`/fornecedores/${fornecedor.empresa.cnpj_basico}`)}>
        <Info className="h-4 w-4" />
        Abrir detalhe
      </Button>
    </div>
  );
}

function FactorLine({ label, value }: { label: string; value: number }) {
  return (
    <div className="grid grid-cols-[92px_1fr_36px] items-center gap-2">
      <span className="text-muted-foreground">{label}</span>
      <Progress value={value} indicatorClassName={progressClass(value)} />
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}

function FornecedorDetailPage({ cnpjBasico, navigate }: { cnpjBasico: string; navigate: (to: string) => void }) {
  const fornecedor = getFornecedorByCnpj(cnpjBasico);

  if (!fornecedor) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Fornecedor nao encontrado</CardTitle>
        </CardHeader>
        <CardContent>
          <Button onClick={() => navigate("/")}>
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
        </CardContent>
      </Card>
    );
  }

  const mudancas = getMudancasRelevantes(fornecedor);
  const city = dominios.municipios.get(fornecedor.estabelecimento.municipio) ?? fornecedor.estabelecimento.municipio;
  const socialProof = contratantesDoFornecedor(fornecedor.empresa.cnpj_basico);

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => navigate("/")}>
          <ArrowLeft className="h-4 w-4" />
          Lista
        </Button>
        <Button variant="outline" onClick={() => navigate("/match")}>
          <Search className="h-4 w-4" />
          Match
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className={situacaoBadgeClass(fornecedor.estabelecimento.situacao_cadastral)}>
                  {situacoes[fornecedor.estabelecimento.situacao_cadastral]}
                </Badge>
                <OriginBadge origin="PUBLICO" />
                <Badge variant="outline" className={riskBadgeClass(fornecedor.scoreJun.score_geral)}>
                  {riscoLabel(fornecedor.scoreJun.faixa_risco)}
                </Badge>
              </div>
              <h2 className="mt-4 text-2xl font-semibold tracking-normal text-slate-950">{fornecedor.empresa.razao_social}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{fornecedor.estabelecimento.nome_fantasia || "Nome fantasia nao informado"}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-sm text-muted-foreground">
                <span>{formatCnpj(fornecedor.estabelecimento)}</span>
                <span>{city} - {fornecedor.estabelecimento.uf}</span>
                <span>{fornecedor.estabelecimento.cnae_fiscal_principal} - {dominios.cnaes.get(fornecedor.estabelecimento.cnae_fiscal_principal)}</span>
              </div>
            </div>
            <div className="min-w-[220px] rounded-md border bg-slate-50 p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Score geral atual</span>
                <span className="text-3xl font-semibold">{fornecedor.scoreJun.score_geral}</span>
              </div>
              <Progress value={fornecedor.scoreJun.score_geral} indicatorClassName={progressClass(fornecedor.scoreJun.score_geral)} />
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Risco da empresa</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-muted-foreground">Classificacao</span>
              <Badge variant="outline" className={riskBadgeClass(fornecedor.scoreJun.score_geral)}>
                {riscoLabel(fornecedor.scoreJun.faixa_risco)}
              </Badge>
            </div>
            <div className="grid gap-2">
              {fornecedor.scoreJun.penalidades.length ? (
                fornecedor.scoreJun.penalidades.map((penalty, index) => (
                  <div key={`${penalty.eixo}-${index}`} className="rounded-md border bg-white p-3 text-sm">
                    <div className="font-medium text-slate-800">{eixoLabels[penalty.eixo]}</div>
                    <div className="mt-1 text-muted-foreground">{penalty.motivo}</div>
                    <div className="mt-2 font-semibold text-red-700">{penalty.impacto}</div>
                  </div>
                ))
              ) : (
                <div className="rounded-md border bg-white p-3 text-sm text-muted-foreground">
                  Sem penalizacoes no periodo atual.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Variancia maio para junho</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between rounded-md border bg-white p-3">
              <span className="text-sm text-muted-foreground">Delta do score</span>
              <Delta value={fornecedor.scoreJun.delta_maio_junho} />
            </div>
            <div className="grid gap-2">
              {mudancas.map((mudanca) => (
                <div key={mudanca} className="rounded-md border bg-white p-3 text-sm text-muted-foreground">
                  {mudanca}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Prova social</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <SignalRow label="Contratantes no ecossistema" value={fornecedor.sinais.numero_contratantes_ecossistema.valor} origin="MOCK" />
            <SignalRow label="Contratantes atuais" value={socialProof.length} origin="MOCK" />
            <div className="grid gap-2">
              {socialProof.map((contratante) => (
                <div key={contratante.cnpj_basico} className="rounded-md border bg-white p-3 text-sm">
                  <div className="font-medium">{contratante.razao_social}</div>
                  <div className="text-muted-foreground">{contratante.setor}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="resumo">
        <TabsList>
          <TabsTrigger value="resumo">Resumo</TabsTrigger>
          <TabsTrigger value="eixos">Eixos</TabsTrigger>
          <TabsTrigger value="socios">Socios e fiscal</TabsTrigger>
        </TabsList>

        <TabsContent value="resumo">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Receita Federal</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                <KeyValueWithOrigin label="CNAE principal" value={`${fornecedor.estabelecimento.cnae_fiscal_principal} - ${dominios.cnaes.get(fornecedor.estabelecimento.cnae_fiscal_principal)}`} origin="PUBLICO" />
                <KeyValueWithOrigin label="Natureza juridica" value={`${fornecedor.empresa.natureza_juridica} - ${dominios.naturezas.get(fornecedor.empresa.natureza_juridica)}`} origin="PUBLICO" />
                <KeyValueWithOrigin label="Porte" value={portes[fornecedor.empresa.porte_empresa]} origin="PUBLICO" />
                <KeyValueWithOrigin label="Capital social" value={formatCurrency(fornecedor.empresa.capital_social)} origin="PUBLICO" />
                <KeyValueWithOrigin label="Data inicio" value={formatDate(fornecedor.estabelecimento.data_inicio_atividade)} origin="PUBLICO" />
                <KeyValueWithOrigin label="Motivo situacao" value={`${fornecedor.estabelecimento.motivo_situacao_cadastral} - ${dominios.motivos.get(fornecedor.estabelecimento.motivo_situacao_cadastral)}`} origin="PUBLICO" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Sinais wehandle</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <SignalBar label="Indice de aderencia" value={fornecedor.sinais.indice_aderencia.valor} origin={fornecedor.sinais.indice_aderencia.origem} />
                <SignalBar label="Indice de conformidade" value={fornecedor.sinais.indice_conformidade.valor} origin={fornecedor.sinais.indice_conformidade.origem} />
                <SanctionPanel sancoes={fornecedor.sancoes} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="eixos">
          <Card>
            <CardHeader>
              <CardTitle>Eixos do score geral</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 md:grid-cols-2">
                {Object.entries(fornecedor.scoreJun.eixos).map(([eixo, eixoScore]) => (
                  <div key={eixo} className="rounded-md border bg-white p-4">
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
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="socios">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Quadro societario</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <BeforeAfter label="Maio/2026" value={String(fornecedor.sociosMay.length)} />
                  <BeforeAfter label="Atual" value={String(fornecedor.sociosJun.length)} />
                </div>
                <div className="grid gap-2">
                  {fornecedor.sociosJun.map((socio) => (
                    <div key={`${socio.nome_socio_razao_social}-${socio.data_entrada_sociedade}`} className="rounded-md border bg-white p-3">
                      <div className="text-sm font-medium">{socio.nome_socio_razao_social}</div>
                      <div className="text-xs text-muted-foreground">
                        {socio.identificador_socio} - {dominios.qualificacoes.get(socio.qualificacao_socio)} - entrada {formatDate(socio.data_entrada_sociedade)}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Fiscal e Simples</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <BeforeAfter label="Simples maio" value={fornecedor.simplesMay.opcao_pelo_simples} />
                  <BeforeAfter label="Simples junho" value={fornecedor.simplesJun.opcao_pelo_simples} />
                </div>
                <KeyValueWithOrigin label="Exclusao Simples" value={formatDate(fornecedor.simplesJun.data_exclusao_simples)} origin="PUBLICO" />
                <KeyValueWithOrigin label="Opcao MEI" value={fornecedor.simplesJun.opcao_pelo_mei} origin="PUBLICO" />
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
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
          <TooltipContent>{sancoes[key].presente ? sancoes[key].detalhe : "Ausencia marcada explicitamente"}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}

function SanctionPanel({ sancoes }: { sancoes: Sancoes }) {
  return (
    <div className="rounded-md border bg-white p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="text-sm font-medium">Sancoes</div>
        <OriginBadge origin="MOCK" />
      </div>
      <SanctionBadges sancoes={sancoes} />
    </div>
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

function SignalBar({ label, value, origin }: { label: string; value: number; origin: Origem }) {
  return (
    <div className="rounded-md border bg-white p-4">
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="flex items-center gap-2 text-sm font-medium">
          {value}
          <OriginBadge origin={origin} />
        </span>
      </div>
      <Progress value={value} indicatorClassName={progressClass(value)} />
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

function KeyValueWithOrigin({ label, value, origin }: { label: string; value: string; origin: Origem }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b py-3 last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="flex max-w-[70%] items-start justify-end gap-2 text-right text-sm font-medium">
        {value}
        <OriginBadge origin={origin} />
      </span>
    </div>
  );
}

function BeforeAfter({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border bg-white p-4">
      <div className="text-xs font-medium uppercase text-muted-foreground">{label}</div>
      <div className="mt-2 text-2xl font-semibold">{value}</div>
    </div>
  );
}

export default App;
