type GeminiSuccess<T> = {
  ok: true;
  data: T;
  rawText: string;
};

type GeminiFailure = {
  ok: false;
  errorType: "missing_key" | "rate_limit" | "timeout" | "parse" | "network" | "api";
  message: string;
  status?: number;
};

const GEMINI_ENDPOINT =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

function stripJsonFence(value: string) {
  return value
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

export async function callGemini<T = unknown>(prompt: string): Promise<GeminiSuccess<T> | GeminiFailure> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  if (!apiKey) {
    return {
      ok: false,
      errorType: "missing_key",
      message: "Chave VITE_GEMINI_API_KEY nao configurada. O ranking continuou pela analise local.",
    };
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15_000);

  try {
    const response = await fetch(GEMINI_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
      signal: controller.signal,
    });

    if (response.status === 429) {
      return {
        ok: false,
        errorType: "rate_limit",
        status: 429,
        message:
          "O limite gratuito do Gemini foi atingido agora. Mantive o ranking com a analise local.",
      };
    }

    if (!response.ok) {
      return {
        ok: false,
        errorType: "api",
        status: response.status,
        message: `Gemini retornou HTTP ${response.status}. O ranking continuou pela analise local.`,
      };
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (typeof rawText !== "string" || !rawText.trim()) {
      return {
        ok: false,
        errorType: "parse",
        message: "Gemini nao retornou texto JSON valido. Usei a analise local.",
      };
    }

    try {
      return {
        ok: true,
        data: JSON.parse(stripJsonFence(rawText)) as T,
        rawText,
      };
    } catch {
      return {
        ok: false,
        errorType: "parse",
        message: "Nao consegui interpretar o JSON retornado pelo Gemini. Usei a analise local.",
      };
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      return {
        ok: false,
        errorType: "timeout",
        message: "A chamada ao Gemini demorou demais. Usei a analise local.",
      };
    }

    return {
      ok: false,
      errorType: "network",
      message: "Nao foi possivel chamar o Gemini. Usei a analise local.",
    };
  } finally {
    window.clearTimeout(timeout);
  }
}
