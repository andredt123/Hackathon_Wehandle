from __future__ import annotations

import json
import random
from copy import deepcopy
from pathlib import Path


ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"
MONTHS = ("2026-05", "2026-06")
SEED = 20260620


def write_json(path: Path, data: object) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )


def only_digits(value: str) -> str:
    return "".join(ch for ch in value if ch.isdigit())


def cnpj_dv(cnpj_12_digits: str) -> str:
    digits = [int(ch) for ch in only_digits(cnpj_12_digits)]
    if len(digits) != 12:
        raise ValueError("CNPJ base+ordem precisa ter 12 digitos")

    def calc_digit(nums: list[int], weights: list[int]) -> int:
        total = sum(n * w for n, w in zip(nums, weights))
        remainder = total % 11
        return 0 if remainder < 2 else 11 - remainder

    first = calc_digit(digits, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2])
    second = calc_digit(
        digits + [first],
        [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2],
    )
    return f"{first}{second}"


DOMINIOS = {
    "cnaes": [
        {"codigo": "3314710", "descricao": "MANUTENCAO E REPARACAO DE MAQUINAS E EQUIPAMENTOS PARA USO GERAL"},
        {"codigo": "4321500", "descricao": "INSTALACAO E MANUTENCAO ELETRICA"},
        {"codigo": "4322301", "descricao": "INSTALACOES HIDRAULICAS, SANITARIAS E DE GAS"},
        {"codigo": "4330404", "descricao": "SERVICOS DE PINTURA DE EDIFICIOS EM GERAL"},
        {"codigo": "4399103", "descricao": "OBRAS DE ALVENARIA"},
        {"codigo": "4930201", "descricao": "TRANSPORTE RODOVIARIO DE CARGA MUNICIPAL"},
        {"codigo": "4930202", "descricao": "TRANSPORTE RODOVIARIO DE CARGA INTERMUNICIPAL, INTERESTADUAL E INTERNACIONAL"},
        {"codigo": "6201501", "descricao": "DESENVOLVIMENTO DE PROGRAMAS DE COMPUTADOR SOB ENCOMENDA"},
        {"codigo": "6204000", "descricao": "CONSULTORIA EM TECNOLOGIA DA INFORMACAO"},
        {"codigo": "6311900", "descricao": "TRATAMENTO DE DADOS, PROVEDORES DE SERVICOS DE APLICACAO E HOSPEDAGEM NA INTERNET"},
        {"codigo": "7020400", "descricao": "ATIVIDADES DE CONSULTORIA EM GESTAO EMPRESARIAL"},
        {"codigo": "8011101", "descricao": "ATIVIDADES DE VIGILANCIA E SEGURANCA PRIVADA"},
        {"codigo": "8020001", "descricao": "ATIVIDADES DE MONITORAMENTO DE SISTEMAS DE SEGURANCA ELETRONICO"},
        {"codigo": "8111700", "descricao": "SERVICOS COMBINADOS PARA APOIO A EDIFICIOS, EXCETO CONDOMINIOS PREDIAIS"},
        {"codigo": "8121400", "descricao": "LIMPEZA EM PREDIOS E EM DOMICILIOS"},
        {"codigo": "8129000", "descricao": "ATIVIDADES DE LIMPEZA NAO ESPECIFICADAS ANTERIORMENTE"},
        {"codigo": "8130300", "descricao": "ATIVIDADES PAISAGISTICAS"},
        {"codigo": "8211300", "descricao": "SERVICOS COMBINADOS DE ESCRITORIO E APOIO ADMINISTRATIVO"},
    ],
    "naturezas": [
        {"codigo": "2038", "descricao": "SOCIEDADE ANONIMA FECHADA"},
        {"codigo": "2046", "descricao": "SOCIEDADE ANONIMA ABERTA"},
        {"codigo": "2062", "descricao": "SOCIEDADE EMPRESARIA LIMITADA"},
        {"codigo": "2135", "descricao": "EMPRESARIO INDIVIDUAL"},
        {"codigo": "2305", "descricao": "EMPRESA INDIVIDUAL DE RESPONSABILIDADE LIMITADA"},
        {"codigo": "2143", "descricao": "COOPERATIVA"},
    ],
    "municipios": [
        {"codigo": "4123", "descricao": "BELO HORIZONTE"},
        {"codigo": "6001", "descricao": "RIO DE JANEIRO"},
        {"codigo": "6291", "descricao": "CAMPINAS"},
        {"codigo": "7107", "descricao": "SAO PAULO"},
        {"codigo": "7535", "descricao": "CURITIBA"},
        {"codigo": "8801", "descricao": "PORTO ALEGRE"},
        {"codigo": "9701", "descricao": "BRASILIA"},
    ],
    "qualificacoes": [
        {"codigo": "00", "descricao": "NAO INFORMADO"},
        {"codigo": "05", "descricao": "ADMINISTRADOR"},
        {"codigo": "10", "descricao": "DIRETOR"},
        {"codigo": "16", "descricao": "PRESIDENTE"},
        {"codigo": "22", "descricao": "SOCIO"},
        {"codigo": "49", "descricao": "SOCIO-ADMINISTRADOR"},
        {"codigo": "65", "descricao": "TITULAR PESSOA FISICA RESIDENTE OU DOMICILIADO NO BRASIL"},
    ],
    "paises": [
        {"codigo": "249", "descricao": "ESTADOS UNIDOS"},
    ],
    "motivos": [
        {"codigo": "00", "descricao": "SEM MOTIVO"},
        {"codigo": "01", "descricao": "EXTINCAO POR ENCERRAMENTO LIQUIDACAO VOLUNTARIA"},
        {"codigo": "54", "descricao": "IRREGULARIDADE CADASTRAL"},
        {"codigo": "63", "descricao": "OMISSAO DE DECLARACOES"},
    ],
}


SUPPLIERS = [
    {
        "cnpj_basico": "20010001",
        "razao_social": "ALFA LIMPEZA INTEGRADA LTDA",
        "nome_fantasia": "ALFA LIMPEZA",
        "natureza_juridica": "2062",
        "qualificacao_responsavel": "49",
        "capital_social": "180000,00",
        "porte_empresa": "03",
        "data_inicio_atividade": "20180412",
        "cnae_fiscal_principal": "8121400",
        "cnae_fiscal_secundaria": "8129000,8111700",
        "municipio": "7107",
        "uf": "SP",
        "bairro": "VILA OLIMPIA",
        "logradouro": "DAS ACACIAS",
        "numero": "120",
        "cep": "04530010",
        "ddd": "11",
        "telefone": "33550101",
        "email": "contato@alfalimpeza.example",
        "simples": {"opcao_pelo_simples": "S", "data_opcao_simples": "20190101", "opcao_pelo_mei": "N"},
        "socios": [
            ("MARCOS ANTONIO LIMA", "49", "20180412", "3"),
            ("RENATA SOUZA LIMA", "22", "20190118", "4"),
        ],
        "filiais": [
            {"municipio": "6291", "uf": "SP", "bairro": "CAMBUI", "logradouro": "BARAO DE JAGUARA", "numero": "88", "cep": "13015002"}
        ],
    },
    {
        "cnpj_basico": "20010002",
        "razao_social": "ALTURA SEGURA LIMPEZA TECNICA LTDA",
        "nome_fantasia": "ALTURA SEGURA",
        "natureza_juridica": "2062",
        "qualificacao_responsavel": "49",
        "capital_social": "260000,00",
        "porte_empresa": "03",
        "data_inicio_atividade": "20160203",
        "cnae_fiscal_principal": "8129000",
        "cnae_fiscal_secundaria": "4399103,8121400",
        "municipio": "6001",
        "uf": "RJ",
        "bairro": "CENTRO",
        "logradouro": "RIO BRANCO",
        "numero": "455",
        "cep": "20040007",
        "ddd": "21",
        "telefone": "35550202",
        "email": "operacoes@alturasegura.example",
        "simples": {"opcao_pelo_simples": "S", "data_opcao_simples": "20170101", "opcao_pelo_mei": "N"},
        "socios": [
            ("PAULA CRISTINA MOURA", "49", "20160203", "4"),
            ("DANIEL MOURA FREITAS", "22", "20160203", "4"),
        ],
        "filiais": [],
    },
    {
        "cnpj_basico": "20010003",
        "razao_social": "GUARDIAO VIGILANCIA PATRIMONIAL LTDA",
        "nome_fantasia": "GUARDIAO VIGILANCIA",
        "natureza_juridica": "2062",
        "qualificacao_responsavel": "49",
        "capital_social": "950000,00",
        "porte_empresa": "05",
        "data_inicio_atividade": "20110520",
        "cnae_fiscal_principal": "8011101",
        "cnae_fiscal_secundaria": "8020001",
        "municipio": "7107",
        "uf": "SP",
        "bairro": "BARRA FUNDA",
        "logradouro": "MARQUES DE SAO VICENTE",
        "numero": "980",
        "cep": "01139003",
        "ddd": "11",
        "telefone": "33550303",
        "email": "comercial@guardiaovigilancia.example",
        "simples": {"opcao_pelo_simples": "N", "data_opcao_simples": "00000000", "opcao_pelo_mei": "N"},
        "socios": [
            ("CARLOS EDUARDO RAMOS", "49", "20110520", "5"),
            ("BEATRIZ RAMOS TORRES", "22", "20150310", "4"),
            ("HEITOR SANTANA", "22", "20191202", "4"),
        ],
        "filiais": [
            {"municipio": "6001", "uf": "RJ", "bairro": "TIJUCA", "logradouro": "CONDE DE BONFIM", "numero": "721", "cep": "20520054"},
            {"municipio": "7535", "uf": "PR", "bairro": "BATEL", "logradouro": "SETE DE SETEMBRO", "numero": "2440", "cep": "80240000"},
        ],
    },
    {
        "cnpj_basico": "20010004",
        "razao_social": "SENTINELA MONITORAMENTO E SEGURANCA LTDA",
        "nome_fantasia": "SENTINELA MONITORAMENTO",
        "natureza_juridica": "2062",
        "qualificacao_responsavel": "49",
        "capital_social": "420000,00",
        "porte_empresa": "05",
        "data_inicio_atividade": "20140809",
        "cnae_fiscal_principal": "8020001",
        "cnae_fiscal_secundaria": "8011101",
        "municipio": "4123",
        "uf": "MG",
        "bairro": "FUNCIONARIOS",
        "logradouro": "GETULIO VARGAS",
        "numero": "89",
        "cep": "30112020",
        "ddd": "31",
        "telefone": "33550404",
        "email": "juridico@sentinela.example",
        "simples": {"opcao_pelo_simples": "N", "data_opcao_simples": "00000000", "opcao_pelo_mei": "N"},
        "socios": [
            ("LUCIANA BARBOSA NEVES", "49", "20140809", "4"),
            ("OTAVIO BARBOSA NEVES", "22", "20140809", "5"),
        ],
        "filiais": [],
    },
    {
        "cnpj_basico": "20010005",
        "razao_social": "PRISMA MANUTENCAO PREDIAL LTDA",
        "nome_fantasia": "PRISMA PREDIAL",
        "natureza_juridica": "2062",
        "qualificacao_responsavel": "49",
        "capital_social": "120000,00",
        "porte_empresa": "03",
        "data_inicio_atividade": "20200214",
        "cnae_fiscal_principal": "4321500",
        "cnae_fiscal_secundaria": "4322301,4330404",
        "municipio": "7535",
        "uf": "PR",
        "bairro": "CENTRO CIVICO",
        "logradouro": "CANDIDO DE ABREU",
        "numero": "260",
        "cep": "80530000",
        "ddd": "41",
        "telefone": "33550505",
        "email": "contato@prismapredial.example",
        "simples": {"opcao_pelo_simples": "S", "data_opcao_simples": "20200101", "opcao_pelo_mei": "N"},
        "socios": [
            ("GABRIEL HENRIQUE ALMEIDA", "49", "20200214", "3"),
            ("LARISSA ALMEIDA DIAS", "22", "20200214", "3"),
        ],
        "socios_add_junho": [
            ("MATEUS DIAS ALMEIDA", "22", "20260605", "2"),
        ],
        "filiais": [],
    },
    {
        "cnpj_basico": "20010006",
        "razao_social": "HIDROVALE MANUTENCAO E FACILITIES LTDA",
        "nome_fantasia": "HIDROVALE",
        "natureza_juridica": "2062",
        "qualificacao_responsavel": "49",
        "capital_social": "90000,00",
        "porte_empresa": "01",
        "data_inicio_atividade": "20210301",
        "cnae_fiscal_principal": "4322301",
        "cnae_fiscal_secundaria": "8111700",
        "municipio": "6001",
        "uf": "RJ",
        "bairro": "SAO CRISTOVAO",
        "logradouro": "FONSECA TELLES",
        "numero": "174",
        "cep": "20940000",
        "ddd": "21",
        "telefone": "33550606",
        "email": "adm@hidrovale.example",
        "simples": {"opcao_pelo_simples": "S", "data_opcao_simples": "20210101", "opcao_pelo_mei": "N"},
        "socios": [
            ("FABIO CUNHA RIBEIRO", "49", "20210301", "4"),
        ],
        "filiais": [],
    },
    {
        "cnpj_basico": "20010007",
        "razao_social": "NORTE FACILITIES INTEGRADAS LTDA",
        "nome_fantasia": "NORTE FACILITIES",
        "natureza_juridica": "2062",
        "qualificacao_responsavel": "49",
        "capital_social": "680000,00",
        "porte_empresa": "05",
        "data_inicio_atividade": "20120716",
        "cnae_fiscal_principal": "8111700",
        "cnae_fiscal_secundaria": "8121400,8211300",
        "municipio": "7107",
        "uf": "SP",
        "bairro": "PINHEIROS",
        "logradouro": "FRADIQUE COUTINHO",
        "numero": "740",
        "cep": "05416001",
        "ddd": "11",
        "telefone": "33550707",
        "email": "contratos@nortefacilities.example",
        "simples": {"opcao_pelo_simples": "N", "data_opcao_simples": "00000000", "opcao_pelo_mei": "N"},
        "socios": [
            ("MARINA FIGUEIREDO COSTA", "49", "20120716", "4"),
            ("RAFAEL COSTA MENDES", "10", "20120716", "4"),
            ("TERESA FERNANDES", "22", "20150811", "5"),
        ],
        "filiais": [
            {"municipio": "6001", "uf": "RJ", "bairro": "BOTAFOGO", "logradouro": "VOLUNTARIOS DA PATRIA", "numero": "310", "cep": "22270010"},
            {"municipio": "8801", "uf": "RS", "bairro": "MOINHOS DE VENTO", "logradouro": "INDEPENDENCIA", "numero": "1021", "cep": "90035072"},
            {"municipio": "9701", "uf": "DF", "bairro": "ASA NORTE", "logradouro": "CLN 112", "numero": "45", "cep": "70762520"},
        ],
    },
    {
        "cnpj_basico": "20010008",
        "razao_social": "ROTA CERTA TRANSPORTES DE CARGAS LTDA",
        "nome_fantasia": "ROTA CERTA",
        "natureza_juridica": "2062",
        "qualificacao_responsavel": "49",
        "capital_social": "520000,00",
        "porte_empresa": "05",
        "data_inicio_atividade": "20150922",
        "cnae_fiscal_principal": "4930202",
        "cnae_fiscal_secundaria": "4930201",
        "municipio": "7535",
        "uf": "PR",
        "bairro": "CIC",
        "logradouro": "JUSCELINO KUBITSCHEK",
        "numero": "5410",
        "cep": "81260000",
        "ddd": "41",
        "telefone": "33550808",
        "email": "operacoes@rotacerta.example",
        "simples": {"opcao_pelo_simples": "N", "data_opcao_simples": "00000000", "opcao_pelo_mei": "N"},
        "socios": [
            ("JOAO PEDRO MATTOS", "49", "20150922", "4"),
            ("CAMILA MATTOS", "22", "20170630", "3"),
        ],
        "filiais": [
            {"municipio": "7107", "uf": "SP", "bairro": "VILA LEOPOLDINA", "logradouro": "IMPERATRIZ LEOPOLDINA", "numero": "1120", "cep": "05305010"}
        ],
    },
    {
        "cnpj_basico": "20010009",
        "razao_social": "EXPRESSO URBANO CARGAS LTDA",
        "nome_fantasia": "EXPRESSO URBANO",
        "natureza_juridica": "2062",
        "qualificacao_responsavel": "49",
        "capital_social": "70000,00",
        "porte_empresa": "01",
        "data_inicio_atividade": "20220418",
        "cnae_fiscal_principal": "4930201",
        "cnae_fiscal_secundaria": "4930202",
        "municipio": "4123",
        "uf": "MG",
        "bairro": "BARREIRO",
        "logradouro": "OLINDA",
        "numero": "385",
        "cep": "30640010",
        "ddd": "31",
        "telefone": "33550909",
        "email": "financeiro@expressourbano.example",
        "simples": {"opcao_pelo_simples": "S", "data_opcao_simples": "20220101", "opcao_pelo_mei": "N"},
        "socios": [
            ("ANDRE LUIZ SANTOS", "49", "20220418", "3"),
        ],
        "filiais": [],
    },
    {
        "cnpj_basico": "20010010",
        "razao_social": "BYTESUL TECNOLOGIA E SERVICOS LTDA",
        "nome_fantasia": "BYTESUL",
        "natureza_juridica": "2062",
        "qualificacao_responsavel": "49",
        "capital_social": "150000,00",
        "porte_empresa": "03",
        "data_inicio_atividade": "20191104",
        "cnae_fiscal_principal": "6201501",
        "cnae_fiscal_secundaria": "6204000,6311900",
        "municipio": "8801",
        "uf": "RS",
        "bairro": "PETROPOLIS",
        "logradouro": "IPIRANGA",
        "numero": "6681",
        "cep": "90619900",
        "ddd": "51",
        "telefone": "33551010",
        "email": "hello@bytesul.example",
        "simples": {"opcao_pelo_simples": "S", "data_opcao_simples": "20200101", "opcao_pelo_mei": "N"},
        "socios": [
            ("MARIANA QUADROS", "49", "20191104", "3"),
            ("LEONARDO QUADROS", "22", "20210113", "3"),
        ],
        "filiais": [],
    },
    {
        "cnpj_basico": "20010011",
        "razao_social": "NUVEM CLARA TI LTDA",
        "nome_fantasia": "NUVEM CLARA",
        "natureza_juridica": "2062",
        "qualificacao_responsavel": "49",
        "capital_social": "320000,00",
        "porte_empresa": "03",
        "data_inicio_atividade": "20170627",
        "cnae_fiscal_principal": "6204000",
        "cnae_fiscal_secundaria": "6201501,6311900",
        "municipio": "7107",
        "uf": "SP",
        "bairro": "PARAISO",
        "logradouro": "VERGUEIRO",
        "numero": "1009",
        "cep": "04101000",
        "ddd": "11",
        "telefone": "33551111",
        "email": "suporte@nuvemclara.example",
        "simples": {"opcao_pelo_simples": "S", "data_opcao_simples": "20180101", "opcao_pelo_mei": "N"},
        "socios": [
            ("PATRICIA NOGUEIRA", "49", "20170627", "4"),
            ("SERGIO NOGUEIRA", "22", "20170627", "4"),
        ],
        "filiais": [
            {"municipio": "9701", "uf": "DF", "bairro": "ASA SUL", "logradouro": "SCS QUADRA 2", "numero": "210", "cep": "70302914"}
        ],
    },
    {
        "cnpj_basico": "20010012",
        "razao_social": "DATALINK TRATAMENTO DE DADOS LTDA",
        "nome_fantasia": "DATALINK",
        "natureza_juridica": "2062",
        "qualificacao_responsavel": "49",
        "capital_social": "110000,00",
        "porte_empresa": "03",
        "data_inicio_atividade": "20200819",
        "cnae_fiscal_principal": "6311900",
        "cnae_fiscal_secundaria": "6204000",
        "municipio": "6291",
        "uf": "SP",
        "bairro": "TAQUARAL",
        "logradouro": "NOSSA SENHORA DE FATIMA",
        "numero": "510",
        "cep": "13090085",
        "ddd": "19",
        "telefone": "33551212",
        "email": "dados@datalink.example",
        "simples": {"opcao_pelo_simples": "S", "data_opcao_simples": "20210101", "opcao_pelo_mei": "N"},
        "socios": [
            ("VICTOR MARTINS LOPES", "49", "20200819", "3"),
            ("NATALIA MARTINS", "22", "20200819", "3"),
        ],
        "socios_remove_junho": ["NATALIA MARTINS"],
        "filiais": [],
    },
    {
        "cnpj_basico": "20010013",
        "razao_social": "APICE CONSULTORIA EMPRESARIAL LTDA",
        "nome_fantasia": "APICE CONSULTORIA",
        "natureza_juridica": "2062",
        "qualificacao_responsavel": "49",
        "capital_social": "240000,00",
        "porte_empresa": "03",
        "data_inicio_atividade": "20150305",
        "cnae_fiscal_principal": "7020400",
        "cnae_fiscal_secundaria": "8211300",
        "municipio": "7107",
        "uf": "SP",
        "bairro": "ITAIM BIBI",
        "logradouro": "JOAQUIM FLORIANO",
        "numero": "466",
        "cep": "04534002",
        "ddd": "11",
        "telefone": "33551313",
        "email": "consultoria@apice.example",
        "simples": {"opcao_pelo_simples": "S", "data_opcao_simples": "20160101", "opcao_pelo_mei": "N"},
        "socios": [
            ("EDUARDO MEIRELES", "49", "20150305", "4"),
            ("CLARA MEIRELES", "22", "20180109", "3"),
        ],
        "filiais": [],
    },
    {
        "cnpj_basico": "20010014",
        "razao_social": "VETOR COMPLIANCE CONSULTORIA LTDA",
        "nome_fantasia": "VETOR COMPLIANCE",
        "natureza_juridica": "2062",
        "qualificacao_responsavel": "49",
        "capital_social": "160000,00",
        "porte_empresa": "03",
        "data_inicio_atividade": "20180911",
        "cnae_fiscal_principal": "7020400",
        "cnae_fiscal_secundaria": "6204000",
        "municipio": "9701",
        "uf": "DF",
        "bairro": "ASA NORTE",
        "logradouro": "SCN QUADRA 5",
        "numero": "50",
        "cep": "70715010",
        "ddd": "61",
        "telefone": "33551414",
        "email": "governanca@vetorcompliance.example",
        "simples": {"opcao_pelo_simples": "S", "data_opcao_simples": "20190101", "opcao_pelo_mei": "N"},
        "socios": [
            ("MONICA VALENTE", "49", "20180911", "4"),
            ("RICARDO VALENTE", "22", "20180911", "4"),
            ("GLOBAL ETHICS ADVISORY LLC", "22", "20200120", "0", "3", "249"),
        ],
        "filiais": [],
    },
    {
        "cnpj_basico": "20010015",
        "razao_social": "VERDEVIDA CONSERVACAO E PAISAGISMO LTDA",
        "nome_fantasia": "VERDEVIDA",
        "natureza_juridica": "2062",
        "qualificacao_responsavel": "49",
        "capital_social": "80000,00",
        "porte_empresa": "01",
        "data_inicio_atividade": "20210607",
        "cnae_fiscal_principal": "8130300",
        "cnae_fiscal_secundaria": "8121400",
        "municipio": "7535",
        "uf": "PR",
        "bairro": "AGUA VERDE",
        "logradouro": "REPUBLICA ARGENTINA",
        "numero": "1310",
        "cep": "80620010",
        "ddd": "41",
        "telefone": "33551515",
        "email": "verdevida@verdevida.example",
        "simples": {"opcao_pelo_simples": "S", "data_opcao_simples": "20220101", "opcao_pelo_mei": "N"},
        "socios": [
            ("DIEGO SERRANO", "49", "20210607", "3"),
            ("AMANDA SERRANO", "22", "20210607", "3"),
        ],
        "filiais": [],
    },
    {
        "cnpj_basico": "20010016",
        "razao_social": "ECOLIMPA CONSERVACAO LTDA",
        "nome_fantasia": "ECOLIMPA",
        "natureza_juridica": "2062",
        "qualificacao_responsavel": "49",
        "capital_social": "65000,00",
        "porte_empresa": "01",
        "data_inicio_atividade": "20230502",
        "cnae_fiscal_principal": "8121400",
        "cnae_fiscal_secundaria": "8130300",
        "municipio": "6001",
        "uf": "RJ",
        "bairro": "MADUREIRA",
        "logradouro": "EDGAR ROMERO",
        "numero": "98",
        "cep": "21360020",
        "ddd": "21",
        "telefone": "33551616",
        "email": "fiscal@ecolimpa.example",
        "simples": {"opcao_pelo_simples": "S", "data_opcao_simples": "20240101", "opcao_pelo_mei": "N"},
        "simples_junho": {"opcao_pelo_simples": "N", "data_exclusao_simples": "20260610"},
        "socios": [
            ("JULIANA ROCHA PINTO", "49", "20230502", "3"),
        ],
        "filiais": [],
    },
    {
        "cnpj_basico": "20010017",
        "razao_social": "ALVENAR SERVICOS PREDIAIS LTDA",
        "nome_fantasia": "ALVENAR SERVICOS",
        "natureza_juridica": "2062",
        "qualificacao_responsavel": "49",
        "capital_social": "140000,00",
        "porte_empresa": "03",
        "data_inicio_atividade": "20171201",
        "cnae_fiscal_principal": "4330404",
        "cnae_fiscal_secundaria": "4399103,4321500",
        "municipio": "4123",
        "uf": "MG",
        "bairro": "SAVASSI",
        "logradouro": "PERNAMBUCO",
        "numero": "1100",
        "cep": "30130151",
        "ddd": "31",
        "telefone": "33551717",
        "email": "obras@alvenar.example",
        "simples": {"opcao_pelo_simples": "S", "data_opcao_simples": "20180101", "opcao_pelo_mei": "N"},
        "socios": [
            ("BRUNO CASTRO ALVES", "49", "20171201", "4"),
            ("TANIA CASTRO", "22", "20190221", "4"),
        ],
        "filiais": [],
    },
    {
        "cnpj_basico": "20010018",
        "razao_social": "TECNOFRIO MANUTENCAO LTDA",
        "nome_fantasia": "TECNOFRIO",
        "natureza_juridica": "2062",
        "qualificacao_responsavel": "49",
        "capital_social": "105000,00",
        "porte_empresa": "03",
        "data_inicio_atividade": "20190424",
        "cnae_fiscal_principal": "3314710",
        "cnae_fiscal_secundaria": "4321500",
        "municipio": "7107",
        "uf": "SP",
        "bairro": "MOOCA",
        "logradouro": "PAES DE BARROS",
        "numero": "2412",
        "cep": "03149000",
        "ddd": "11",
        "telefone": "33551818",
        "email": "servicos@tecnofrio.example",
        "simples": {"opcao_pelo_simples": "S", "data_opcao_simples": "20200101", "opcao_pelo_mei": "N"},
        "socios": [
            ("LUIS FELIPE DIAS", "49", "20190424", "3"),
            ("SIMONE DIAS", "22", "20200316", "4"),
        ],
        "filiais": [],
    },
    {
        "cnpj_basico": "20010019",
        "razao_social": "APOIOMAX SERVICOS ADMINISTRATIVOS LTDA",
        "nome_fantasia": "APOIOMAX",
        "natureza_juridica": "2062",
        "qualificacao_responsavel": "49",
        "capital_social": "58000,00",
        "porte_empresa": "01",
        "data_inicio_atividade": "20240109",
        "cnae_fiscal_principal": "8211300",
        "cnae_fiscal_secundaria": "7020400",
        "municipio": "8801",
        "uf": "RS",
        "bairro": "CENTRO HISTORICO",
        "logradouro": "ANDRADAS",
        "numero": "1121",
        "cep": "90020015",
        "ddd": "51",
        "telefone": "33551919",
        "email": "contato@apoiomax.example",
        "simples": {"opcao_pelo_simples": "S", "data_opcao_simples": "20240101", "opcao_pelo_mei": "N"},
        "socios": [
            ("FERNANDA LOPES PRADO", "49", "20240109", "3"),
        ],
        "filiais": [],
    },
    {
        "cnpj_basico": "20010020",
        "razao_social": "BRASILSERV GESTAO DE FACILITIES LTDA",
        "nome_fantasia": "BRASILSERV",
        "natureza_juridica": "2062",
        "qualificacao_responsavel": "49",
        "capital_social": "210000,00",
        "porte_empresa": "03",
        "data_inicio_atividade": "20161005",
        "cnae_fiscal_principal": "8111700",
        "cnae_fiscal_secundaria": "8121400,8211300",
        "municipio": "9701",
        "uf": "DF",
        "bairro": "SIA",
        "logradouro": "TRECHO 3",
        "numero": "910",
        "cep": "71200030",
        "ddd": "61",
        "telefone": "33552020",
        "email": "cadastro@brasilserv.example",
        "simples": {"opcao_pelo_simples": "S", "data_opcao_simples": "20170101", "opcao_pelo_mei": "N"},
        "socios": [
            ("ALEXANDRE QUEIROZ", "49", "20161005", "4"),
            ("MARTA QUEIROZ", "22", "20161005", "4"),
        ],
        "filiais": [
            {"municipio": "7107", "uf": "SP", "bairro": "SANTO AMARO", "logradouro": "ADOLFO PINHEIRO", "numero": "1029", "cep": "04733000"}
        ],
    },
]


CONTRATANTES = [
    {
        "cnpj_basico": "30020001",
        "razao_social": "INDUSTRIA HORIZONTE SA",
        "natureza_juridica": "2038",
        "qualificacao_responsavel": "16",
        "capital_social": "24000000,00",
        "porte_empresa": "05",
        "ente_federativo_responsavel": "",
        "setor": "Industria",
        "fornecedores_contratados": ["20010003", "20010007", "20010017", "20010018"],
    },
    {
        "cnpj_basico": "30020002",
        "razao_social": "REDE AURORA VAREJO LTDA",
        "natureza_juridica": "2062",
        "qualificacao_responsavel": "10",
        "capital_social": "18000000,00",
        "porte_empresa": "05",
        "ente_federativo_responsavel": "",
        "setor": "Varejo",
        "fornecedores_contratados": ["20010001", "20010008", "20010010", "20010015"],
    },
    {
        "cnpj_basico": "30020003",
        "razao_social": "HOSPITAL NOVO CUIDADO SA",
        "natureza_juridica": "2038",
        "qualificacao_responsavel": "16",
        "capital_social": "32000000,00",
        "porte_empresa": "05",
        "ente_federativo_responsavel": "",
        "setor": "Saude",
        "fornecedores_contratados": ["20010002", "20010006", "20010011", "20010016"],
    },
    {
        "cnpj_basico": "30020004",
        "razao_social": "LOGISTICA ATLANTICA LTDA",
        "natureza_juridica": "2062",
        "qualificacao_responsavel": "49",
        "capital_social": "12500000,00",
        "porte_empresa": "05",
        "ente_federativo_responsavel": "",
        "setor": "Logistica",
        "fornecedores_contratados": ["20010004", "20010008", "20010009", "20010014"],
    },
    {
        "cnpj_basico": "30020005",
        "razao_social": "CENTRO CORPORATIVO AXIS LTDA",
        "natureza_juridica": "2062",
        "qualificacao_responsavel": "49",
        "capital_social": "9000000,00",
        "porte_empresa": "05",
        "ente_federativo_responsavel": "",
        "setor": "Servicos corporativos",
        "fornecedores_contratados": ["20010005", "20010007", "20010012", "20010013", "20010020"],
    },
]


SANCIONADOS = {
    "20010004": {
        "ceis": {"presente": True, "detalhe": "CEIS-MOCK-2025-004", "data_referencia": "20251215"},
        "cnep": {"presente": False, "detalhe": None, "data_referencia": "00000000"},
        "cepim": {"presente": False, "detalhe": None, "data_referencia": "00000000"},
    },
    "20010014": {
        "ceis": {"presente": False, "detalhe": None, "data_referencia": "00000000"},
        "cnep": {"presente": True, "detalhe": "CNEP-MOCK-2024-014", "data_referencia": "20241104"},
        "cepim": {"presente": False, "detalhe": None, "data_referencia": "00000000"},
    },
    "20010020": {
        "ceis": {"presente": False, "detalhe": None, "data_referencia": "00000000"},
        "cnep": {"presente": False, "detalhe": None, "data_referencia": "00000000"},
        "cepim": {"presente": True, "detalhe": "CEPIM-MOCK-2026-020", "data_referencia": "20260322"},
    },
}


STATUS_JUNHO = {
    "20010009": {
        "situacao_cadastral": "03",
        "data_situacao_cadastral": "20260612",
        "motivo_situacao_cadastral": "54",
    },
    "20010020": {
        "situacao_cadastral": "04",
        "data_situacao_cadastral": "20260603",
        "motivo_situacao_cadastral": "63",
    },
}


def empresa_record(supplier: dict) -> dict:
    return {
        "cnpj_basico": supplier["cnpj_basico"],
        "razao_social": supplier["razao_social"],
        "natureza_juridica": supplier["natureza_juridica"],
        "qualificacao_responsavel": supplier["qualificacao_responsavel"],
        "capital_social": supplier["capital_social"],
        "porte_empresa": supplier["porte_empresa"],
        "ente_federativo_responsavel": "",
    }


def build_estabelecimento(
    supplier: dict,
    month: str,
    ordem: int,
    filial: dict | None = None,
) -> dict:
    is_matriz = ordem == 1
    cnpj_ordem = f"{ordem:04d}"
    address = supplier if filial is None else filial
    status = {
        "situacao_cadastral": "02",
        "data_situacao_cadastral": supplier["data_inicio_atividade"],
        "motivo_situacao_cadastral": "00",
    }
    if month == "2026-06" and supplier["cnpj_basico"] in STATUS_JUNHO:
        status = STATUS_JUNHO[supplier["cnpj_basico"]]
    return {
        "cnpj_basico": supplier["cnpj_basico"],
        "cnpj_ordem": cnpj_ordem,
        "cnpj_dv": cnpj_dv(supplier["cnpj_basico"] + cnpj_ordem),
        "identificador_matriz_filial": "1" if is_matriz else "2",
        "nome_fantasia": supplier["nome_fantasia"] if is_matriz else f"{supplier['nome_fantasia']} FILIAL {ordem - 1}",
        "situacao_cadastral": status["situacao_cadastral"],
        "data_situacao_cadastral": status["data_situacao_cadastral"],
        "motivo_situacao_cadastral": status["motivo_situacao_cadastral"],
        "nome_cidade_exterior": "",
        "pais": "",
        "data_inicio_atividade": supplier["data_inicio_atividade"],
        "cnae_fiscal_principal": supplier["cnae_fiscal_principal"],
        "cnae_fiscal_secundaria": supplier["cnae_fiscal_secundaria"],
        "tipo_logradouro": "AVENIDA" if ordem % 2 else "RUA",
        "logradouro": address["logradouro"],
        "numero": address["numero"],
        "complemento": "SALA 10" if is_matriz else "UNIDADE OPERACIONAL",
        "bairro": address["bairro"],
        "cep": address["cep"],
        "uf": address["uf"],
        "municipio": address["municipio"],
        "ddd_1": supplier["ddd"],
        "telefone_1": supplier["telefone"],
        "ddd_2": "",
        "telefone_2": "",
        "ddd_fax": "",
        "fax": "",
        "correio_eletronico": supplier["email"],
        "situacao_especial": "",
        "data_situacao_especial": "00000000",
    }


def masked_cpf(seed_index: int) -> str:
    return f"**{(481000 + seed_index * 7919) % 1000000:06d}*"


def socios_for_month(supplier: dict, month: str) -> list[tuple]:
    socios = list(supplier["socios"])
    if month == "2026-06":
        removidos = set(supplier.get("socios_remove_junho", []))
        socios = [s for s in socios if s[0] not in removidos]
        socios.extend(supplier.get("socios_add_junho", []))
    return socios


def socio_record(supplier: dict, socio: tuple, index: int) -> dict:
    nome, qualificacao, entrada, faixa = socio[:4]
    identificador = socio[4] if len(socio) > 4 else "2"
    pais = socio[5] if len(socio) > 5 else ""
    return {
        "cnpj_basico": supplier["cnpj_basico"],
        "identificador_socio": identificador,
        "nome_socio_razao_social": nome,
        "cnpj_cpf_socio": masked_cpf(index),
        "qualificacao_socio": qualificacao,
        "data_entrada_sociedade": entrada,
        "pais": pais,
        "representante_legal": "",
        "nome_representante": "",
        "qualificacao_representante_legal": "00",
        "faixa_etaria": faixa,
    }


def simples_record(supplier: dict, month: str) -> dict:
    base = {
        "cnpj_basico": supplier["cnpj_basico"],
        "opcao_pelo_simples": supplier["simples"]["opcao_pelo_simples"],
        "data_opcao_simples": supplier["simples"]["data_opcao_simples"],
        "data_exclusao_simples": "00000000",
        "opcao_pelo_mei": supplier["simples"]["opcao_pelo_mei"],
        "data_opcao_mei": "00000000",
        "data_exclusao_mei": "00000000",
    }
    if month == "2026-06" and "simples_junho" in supplier:
        base.update(supplier["simples_junho"])
    return base


def month_payload(month: str) -> tuple[list[dict], list[dict], list[dict], list[dict]]:
    empresas: list[dict] = []
    estabelecimentos: list[dict] = []
    socios: list[dict] = []
    simples: list[dict] = []
    socio_index = 0

    for supplier in SUPPLIERS:
        empresas.append(empresa_record(supplier))
        estabelecimentos.append(build_estabelecimento(supplier, month, 1))
        for filial_index, filial in enumerate(supplier.get("filiais", []), start=2):
            estabelecimentos.append(build_estabelecimento(supplier, month, filial_index, filial))

        for socio in socios_for_month(supplier, month):
            socios.append(socio_record(supplier, socio, socio_index))
            socio_index += 1

        simples.append(simples_record(supplier, month))

    return empresas, estabelecimentos, socios, simples


def build_sancoes() -> list[dict]:
    rows = []
    empty = {
        "ceis": {"presente": False, "detalhe": None, "data_referencia": "00000000"},
        "cnep": {"presente": False, "detalhe": None, "data_referencia": "00000000"},
        "cepim": {"presente": False, "detalhe": None, "data_referencia": "00000000"},
    }
    for supplier in SUPPLIERS:
        payload = deepcopy(SANCIONADOS.get(supplier["cnpj_basico"], empty))
        for item in payload.values():
            item["origem"] = "MOCK"
        rows.append({"cnpj_basico": supplier["cnpj_basico"], **payload})
    return rows


def years_between(yyyymmdd: str, reference: str = "20260630") -> float:
    year = int(reference[:4]) - int(yyyymmdd[:4])
    month = int(reference[4:6]) - int(yyyymmdd[4:6])
    day = int(reference[6:8]) - int(yyyymmdd[6:8])
    return max(0.0, year + month / 12 + day / 365)


def capital_number(capital: str) -> float:
    return float(capital.replace(".", "").replace(",", "."))


def build_sinais_plataforma() -> list[dict]:
    rng = random.Random(SEED)
    sancoes_by_cnpj = {row["cnpj_basico"]: row for row in build_sancoes()}
    rows = []
    for supplier in SUPPLIERS:
        cnpj = supplier["cnpj_basico"]
        sanction_count = sum(1 for key in ("ceis", "cnep", "cepim") if sancoes_by_cnpj[cnpj][key]["presente"])
        idade = years_between(supplier["data_inicio_atividade"])
        porte_bonus = {"01": 1, "03": 2, "05": 4, "00": 0}[supplier["porte_empresa"]]
        filial_bonus = len(supplier.get("filiais", []))
        capital_bonus = 2 if capital_number(supplier["capital_social"]) >= 300000 else 0
        inactive_penalty = 1 if cnpj in STATUS_JUNHO else 0
        simples_penalty = 1 if "simples_junho" in supplier else 0

        contratantes = int(
            min(
                14,
                max(
                    0,
                    round(idade / 2)
                    + porte_bonus
                    + filial_bonus * 2
                    + capital_bonus
                    + rng.randint(-1, 2)
                    - sanction_count * 4
                    - inactive_penalty * 2,
                ),
            )
        )
        aderencia = max(
            35,
            min(
                96,
                round(58 + min(idade, 12) * 2 + porte_bonus * 2 + filial_bonus * 2 + rng.randint(-7, 8) - sanction_count * 12),
            ),
        )
        conformidade = max(
            25,
            min(
                98,
                round(
                    62
                    + min(idade, 10) * 2
                    + porte_bonus
                    + rng.randint(-8, 8)
                    - sanction_count * 22
                    - inactive_penalty * 24
                    - simples_penalty * 12
                ),
            ),
        )
        rows.append(
            {
                "cnpj_basico": cnpj,
                "numero_contratantes_ecossistema": {"valor": contratantes, "origem": "MOCK"},
                "indice_aderencia": {"valor": aderencia, "origem": "MOCK"},
                "indice_conformidade": {"valor": conformidade, "origem": "MOCK"},
            }
        )
    return rows


def main() -> None:
    for name, rows in DOMINIOS.items():
        write_json(DATA_DIR / "dominios" / f"{name}.json", rows)

    for month in MONTHS:
        empresas, estabelecimentos, socios, simples = month_payload(month)
        month_dir = DATA_DIR / month
        write_json(month_dir / "empresas.json", empresas)
        write_json(month_dir / "estabelecimentos.json", estabelecimentos)
        write_json(month_dir / "socios.json", socios)
        write_json(month_dir / "simples.json", simples)

    write_json(DATA_DIR / "plataforma" / "sancoes.json", build_sancoes())
    write_json(DATA_DIR / "plataforma" / "sinais_plataforma.json", build_sinais_plataforma())
    write_json(DATA_DIR / "contratantes.json", CONTRATANTES)


if __name__ == "__main__":
    main()
