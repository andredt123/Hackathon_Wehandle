# wehandle fornecedores

Frontend React + Vite + TypeScript para score de conformidade e match de fornecedores.

## Rodar localmente

1. Instale as dependencias:

```bash
npm install
```

2. Crie um arquivo `.env` na pasta `frontend`:

```bash
VITE_GEMINI_API_KEY=sua_api_key
```

3. Gere a chave gratuita no Google AI Studio:

[https://aistudio.google.com/api-keys](https://aistudio.google.com/api-keys)

4. Rode o app:

```bash
npm run dev
```

## IA e fallback

O app usa o modelo `gemini-2.5-flash` via endpoint `generateContent`. A chave fica em `VITE_GEMINI_API_KEY` e nao deve ser commitada.

Se a chamada falhar, demorar demais, bater rate limit `429` ou retornar JSON invalido, o sistema continua funcionando com analise local. O Gemini interpreta a busca e explica os finalistas; o ranking e os scores sao calculados localmente em `src/lib/match.ts`.
