from __future__ import annotations

import json
from datetime import date, datetime
from decimal import Decimal
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"
MONTHS = ("2026-05", "2026-06")

WEIGHTS = {
    "situacao_cadastral": 0.30,
    "quadro_societario": 0.20,
    "fiscal": 0.15,
    "juridico": 0.25,
    "capacidade_operacional": 0.10,
}

SITUACOES = {
    "02": "Ativa",
    "03": "Suspensa",
    "04": "Inapta",
    "08": "Baixada",
}

PORTES = {
    "00": "Nao informado",
    "01": "ME",
    "03": "EPP",
    "05": "Demais",
}


def read_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path: Path, data: object) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def parse_date(yyyymmdd: str | None) -> date | None:
    if not yyyymmdd or yyyymmdd == "00000000":
        return None
    return datetime.strptime(yyyymmdd, "%Y%m%d").date()


def reference_end(month: str) -> date:
    year, month_number = [int(part) for part in month.split("-")]
    if month_number == 12:
        return date(year, 12, 31)
    next_month = date(year, month_number + 1, 1)
    return next_month.fromordinal(next_month.toordinal() - 1)


def years_between(start: str, end: date) -> float:
    parsed = parse_date(start)
    if not parsed:
        return 0.0
    return max(0.0, (end - parsed).days / 365.25)


def capital_decimal(value: str) -> Decimal:
    return Decimal(value.replace(".", "").replace(",", "."))


def clamp_score(value: float) -> int:
    return int(round(max(0, min(100, value))))


def penalty(penalties: list[dict], eixo: str, motivo: str, raw_impact: float) -> float:
    weighted_impact = round(raw_impact * WEIGHTS[eixo], 1)
    penalties.append({"eixo": eixo, "motivo": motivo, "impacto": weighted_impact})
    return raw_impact


def axis_situacao(
    estabelecimento: dict,
    ref_date: date,
    penalties: list[dict],
) -> int:
    eixo = "situacao_cadastral"
    score = 100.0
    situacao = estabelecimento["situacao_cadastral"]
    status_penalties = {"03": -45, "04": -70, "08": -80}
    if situacao in status_penalties:
        score += penalty(
            penalties,
            eixo,
            f"Situacao cadastral {SITUACOES.get(situacao, situacao)}",
            status_penalties[situacao],
        )
    elif years_between(estabelecimento["data_situacao_cadastral"], ref_date) > 4:
        score += penalty(penalties, eixo, "Atualizacao cadastral sem evento recente", -4)

    idade = years_between(estabelecimento["data_inicio_atividade"], ref_date)
    if idade < 1:
        score += penalty(penalties, eixo, "Inicio de atividade com menos de 1 ano", -20)
    elif idade < 3:
        score += penalty(penalties, eixo, "Inicio de atividade com menos de 3 anos", -8)

    if estabelecimento["situacao_especial"]:
        score += penalty(penalties, eixo, "Situacao especial informada", -20)

    return clamp_score(score)


def axis_societario(
    socios: list[dict],
    previous_socios: list[dict] | None,
    ref_date: date,
    penalties: list[dict],
) -> int:
    eixo = "quadro_societario"
    score = 100.0
    count = len(socios)
    if count == 0:
        score += penalty(penalties, eixo, "Sem socios no snapshot", -60)
    elif count == 1:
        score += penalty(penalties, eixo, "Quadro societario com apenas 1 socio", -15)
    elif count == 2:
        score += penalty(penalties, eixo, "Quadro societario concentrado em 2 socios", -5)

    if any(row["identificador_socio"] == "3" for row in socios):
        score += penalty(penalties, eixo, "Participacao societaria estrangeira exige diligencia adicional", -6)

    entradas = [years_between(row["data_entrada_sociedade"], ref_date) for row in socios]
    if entradas and min(entradas) < 1:
        score += penalty(penalties, eixo, "Socio com entrada ha menos de 1 ano", -15)
    elif entradas and min(entradas) < 2:
        score += penalty(penalties, eixo, "Socio com entrada ha menos de 2 anos", -7)

    if previous_socios is not None:
        previous_names = {row["nome_socio_razao_social"] for row in previous_socios}
        current_names = {row["nome_socio_razao_social"] for row in socios}
        removed = previous_names - current_names
        added = current_names - previous_names
        if removed:
            score += penalty(penalties, eixo, f"Saida de {len(removed)} socio(s) desde maio/2026", -20)
        if added:
            score += penalty(penalties, eixo, f"Entrada de {len(added)} socio(s) desde maio/2026", -8)

    return clamp_score(score)


def axis_fiscal(
    empresa: dict,
    simples: dict,
    ref_date: date,
    penalties: list[dict],
) -> int:
    eixo = "fiscal"
    score = 100.0
    porte = empresa["porte_empresa"]
    opcao_simples = simples["opcao_pelo_simples"]
    if porte in {"01", "03"} and opcao_simples != "S":
        score += penalty(penalties, eixo, "ME/EPP sem opcao pelo Simples", -12)
    elif opcao_simples == "S":
        score += penalty(penalties, eixo, "Regime Simples requer conferencia fiscal periodica", -4)
    else:
        score += penalty(penalties, eixo, "Regime normal demanda documentacao fiscal ampliada", -3)

    if simples["opcao_pelo_mei"] == "S" and porte != "01":
        score += penalty(penalties, eixo, "MEI informado em porte diferente de ME", -10)

    exclusao = parse_date(simples["data_exclusao_simples"])
    if exclusao and (ref_date - exclusao).days <= 180:
        score += penalty(penalties, eixo, "Exclusao recente do Simples", -25)

    exclusao_mei = parse_date(simples["data_exclusao_mei"])
    if exclusao_mei and (ref_date - exclusao_mei).days <= 180:
        score += penalty(penalties, eixo, "Exclusao recente do MEI", -15)

    return clamp_score(score)


def axis_juridico(sancoes: dict, penalties: list[dict]) -> int:
    eixo = "juridico"
    score = 100.0
    sanction_penalties = {
        "ceis": ("Presenca em CEIS", -45),
        "cnep": ("Presenca em CNEP", -50),
        "cepim": ("Presenca em CEPIM", -35),
    }
    for key, (label, impact) in sanction_penalties.items():
        if sancoes[key]["presente"]:
            score += penalty(penalties, eixo, label, impact)
    return clamp_score(score)


def axis_capacidade(
    empresa: dict,
    estabelecimentos: list[dict],
    penalties: list[dict],
) -> int:
    eixo = "capacidade_operacional"
    score = 100.0
    capital = capital_decimal(empresa["capital_social"])
    if capital < Decimal("50000"):
        score += penalty(penalties, eixo, "Capital social abaixo de R$ 50 mil", -25)
    elif capital < Decimal("100000"):
        score += penalty(penalties, eixo, "Capital social abaixo de R$ 100 mil", -15)
    elif capital < Decimal("300000"):
        score += penalty(penalties, eixo, "Capital social abaixo de R$ 300 mil", -8)

    if empresa["porte_empresa"] == "00":
        score += penalty(penalties, eixo, "Porte da empresa nao informado", -10)

    active_filiais = [
        row
        for row in estabelecimentos
        if row["cnpj_ordem"] != "0001" and row["situacao_cadastral"] == "02"
    ]
    if empresa["porte_empresa"] == "05" and not active_filiais:
        score += penalty(penalties, eixo, "Empresa de porte Demais sem filial ativa no snapshot", -7)
    elif not active_filiais:
        score += penalty(penalties, eixo, "Operacao sem filial ativa no snapshot", -4)

    matriz = next(row for row in estabelecimentos if row["identificador_matriz_filial"] == "1")
    cnaes_operacionais = {"4930201", "4930202", "8011101", "8020001", "8111700", "8121400", "8129000"}
    if matriz["cnae_fiscal_principal"] in cnaes_operacionais and capital < Decimal("1000000"):
        score += penalty(penalties, eixo, "Capital social abaixo de R$ 1 mi para atividade operacional intensiva", -4)

    return clamp_score(score)


def risk_band(score: int) -> str:
    if score >= 75:
        return "baixo"
    if score >= 50:
        return "medio"
    return "alto"


def index_by(items: list[dict], key: str) -> dict[str, dict]:
    return {item[key]: item for item in items}


def group_by(items: list[dict], key: str) -> dict[str, list[dict]]:
    grouped: dict[str, list[dict]] = {}
    for item in items:
        grouped.setdefault(item[key], []).append(item)
    return grouped


def calculate_for_month(month: str, previous: dict[str, Any] | None) -> dict[str, dict]:
    ref_date = reference_end(month)
    empresas = index_by(read_json(DATA_DIR / month / "empresas.json"), "cnpj_basico")
    estabelecimentos = group_by(read_json(DATA_DIR / month / "estabelecimentos.json"), "cnpj_basico")
    socios = group_by(read_json(DATA_DIR / month / "socios.json"), "cnpj_basico")
    simples = index_by(read_json(DATA_DIR / month / "simples.json"), "cnpj_basico")
    sancoes = index_by(read_json(DATA_DIR / "plataforma" / "sancoes.json"), "cnpj_basico")

    previous_socios = previous["socios"] if previous else {}
    results: dict[str, dict] = {}

    for cnpj_basico, empresa in empresas.items():
        estab_rows = estabelecimentos[cnpj_basico]
        matriz = next(row for row in estab_rows if row["identificador_matriz_filial"] == "1")
        socios_rows = socios.get(cnpj_basico, [])
        previous_socios_rows = previous_socios.get(cnpj_basico) if previous_socios else None
        penalties: list[dict] = []

        eixos = {
            "situacao_cadastral": axis_situacao(matriz, ref_date, penalties),
            "quadro_societario": axis_societario(socios_rows, previous_socios_rows, ref_date, penalties),
            "fiscal": axis_fiscal(empresa, simples[cnpj_basico], ref_date, penalties),
            "juridico": axis_juridico(sancoes[cnpj_basico], penalties),
            "capacidade_operacional": axis_capacidade(empresa, estab_rows, penalties),
        }
        weighted = sum(eixos[eixo] * weight for eixo, weight in WEIGHTS.items())
        score = clamp_score(weighted)
        active_filiais = sum(1 for row in estab_rows if row["cnpj_ordem"] != "0001" and row["situacao_cadastral"] == "02")
        results[cnpj_basico] = {
            "mes": month,
            "cnpj_basico": cnpj_basico,
            "score_geral": score,
            "faixa_risco": risk_band(score),
            "pesos": WEIGHTS,
            "eixos": {
                eixo: {
                    "score": eixos[eixo],
                    "peso": WEIGHTS[eixo],
                    "contribuicao": round(eixos[eixo] * WEIGHTS[eixo], 1),
                }
                for eixo in WEIGHTS
            },
            "penalidades": penalties,
            "contexto": {
                "situacao_cadastral": matriz["situacao_cadastral"],
                "situacao_cadastral_descricao": SITUACOES.get(matriz["situacao_cadastral"], "Desconhecida"),
                "porte_empresa": empresa["porte_empresa"],
                "porte_empresa_descricao": PORTES.get(empresa["porte_empresa"], "Desconhecido"),
                "numero_socios": len(socios_rows),
                "numero_filiais_ativas": active_filiais,
                "capital_social": empresa["capital_social"],
            },
            "delta_maio_junho": None,
        }

    return {"scores": results, "socios": socios}


def main() -> None:
    month_state: dict[str, dict] = {}
    previous_state: dict[str, Any] | None = None
    for month in MONTHS:
        state = calculate_for_month(month, previous_state)
        month_state[month] = state["scores"]
        previous_state = state

    may_scores = month_state["2026-05"]
    june_scores = month_state["2026-06"]
    for cnpj_basico, june_row in june_scores.items():
        june_row["delta_maio_junho"] = june_row["score_geral"] - may_scores[cnpj_basico]["score_geral"]

    rows = []
    for month in MONTHS:
        rows.extend(month_state[month][cnpj] for cnpj in sorted(month_state[month]))
    write_json(DATA_DIR / "derived" / "scores.json", rows)


if __name__ == "__main__":
    main()
