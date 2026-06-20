# Score de Conformidade de Fornecedores

Base demonstrativa de score de conformidade de fornecedores. Todos os dados deste
projeto sao mockados. Nao ha banco de dados, backend, API externa, crawler ou
download de dados publicos.

Os arquivos em `data/2026-05/` e `data/2026-06/` espelham o schema e as
convencoes dos dados abertos da Receita Federal, mas continuam sendo MOCKS para
demonstracao. Na interface, esses campos aparecem como origem `PUBLICO` por
representarem o espelho do dado publico. Os sinais de plataforma e sancoes em
`data/plataforma/` aparecem como origem `MOCK`.

## Estrutura

- `generate_mock.py`: gera dominios, fornecedores, snapshots mensais, sancoes,
  sinais de plataforma e contratantes com seed fixo.
- `score.py`: calcula o score geral 0-100 por fornecedor/mes e grava
  `data/derived/scores.json`.
- `data/2026-05/` e `data/2026-06/`: arquivos `empresas.json`,
  `estabelecimentos.json`, `socios.json` e `simples.json` no formato RF.
- `data/dominios/`: tabelas de dominio somente com os codigos usados nos mocks.
- `data/plataforma/`: sancoes e sinais de plataforma mockados.
- `data/contratantes.json`: 5 contratantes e suas carteiras atuais.
- `frontend/`: React + Vite + TypeScript com Tailwind e componentes shadcn/ui.

## Regenerar os dados

```bash
python generate_mock.py
python score.py
```

Os JSONs ja foram gerados uma vez e estao presentes em `data/`, entao a interface
sobe sem precisar regenerar.

## Rodar a interface

```bash
cd frontend
npm install
npm run dev
```

URL local padrao:

```text
http://127.0.0.1:5173/
```

## Score

O score e deterministico e auditavel. Os pesos ficam em `score.py`:

- Situacao cadastral: 30%
- Quadro societario: 20%
- Fiscal: 15%
- Juridico: 25%
- Capacidade operacional: 10%

Cada linha em `data/derived/scores.json` traz:

- `score_geral`
- `faixa_risco`
- `eixos` com score, peso e contribuicao
- `penalidades` no formato `{eixo, motivo, impacto}`
- `delta_maio_junho` para o snapshot de junho

## Mudancas intencionais maio -> junho

- `20010009`: situacao cadastral muda para `03` Suspensa.
- `20010020`: situacao cadastral muda para `04` Inapta.
- `20010005`: entrada de socio em junho/2026.
- `20010012`: saida de socio em junho/2026.
- `20010016`: exclusao recente do Simples em `20260610`.

## Frontend

O frontend usa import estatico dos JSONs em `data/`; nao ha backend. A estrutura
shadcn esta configurada com:

- `frontend/components.json`
- `frontend/tailwind.config.ts`
- `frontend/src/index.css` com CSS variables
- `frontend/src/lib/utils.ts` com `cn`
- componentes em `frontend/src/components/ui/`

Componentes usados: `Card`, `Table`, `Badge`, `Tabs`, `Dialog`, `Progress`,
`Separator`, `ScrollArea`, `Tooltip` e `Button`, com icones de `lucide-react`.
