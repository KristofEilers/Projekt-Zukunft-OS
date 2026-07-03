// Schlanker Ollama-Service. Sauber vom UI getrennt; wird server-seitig
// (Next.js-Route) aufgerufen, damit localhost:11434 erreichbar bleibt.

export class OllamaError extends Error {}

export type OllamaHealth = {
  ok: boolean;
  models: string[];
  error?: string;
};

function normalizeBase(baseUrl: string) {
  return baseUrl.replace(/\/+$/, "");
}

// Prüft, ob Ollama läuft, und listet installierte Modelle.
export async function ollamaHealth(baseUrl: string): Promise<OllamaHealth> {
  try {
    const res = await fetch(`${normalizeBase(baseUrl)}/api/tags`, {
      // kurzer Timeout, damit die UI nicht hängt
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return { ok: false, models: [], error: `HTTP ${res.status}` };
    const data = (await res.json()) as { models?: { name: string }[] };
    return { ok: true, models: (data.models ?? []).map((m) => m.name) };
  } catch (e) {
    return {
      ok: false,
      models: [],
      error: e instanceof Error ? e.message : "nicht erreichbar",
    };
  }
}

// Chat mit grammatik-erzwungenem JSON (`format`=Schema) und ohne Denkmodus
// (`think:false`) – für qwen3 essentiell, sonst kommt ein <think>-Block.
export async function ollamaChatJSON(opts: {
  baseUrl: string;
  model: string;
  system: string;
  user: string;
  schema: Record<string, unknown>;
  temperature: number;
  maxTokens: number;
  signal?: AbortSignal;
}): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${normalizeBase(opts.baseUrl)}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: opts.model,
        messages: [
          { role: "system", content: opts.system },
          { role: "user", content: opts.user },
        ],
        stream: false,
        think: false,
        format: opts.schema,
        options: {
          temperature: opts.temperature,
          num_predict: opts.maxTokens,
        },
      }),
      signal: opts.signal,
    });
  } catch {
    throw new OllamaError(
      "Ollama ist nicht erreichbar. Läuft `ollama serve` unter der eingestellten URL?",
    );
  }

  if (!res.ok) {
    const detail = (await res.text().catch(() => "")).slice(0, 300);
    if (res.status === 404) {
      throw new OllamaError(
        `Modell nicht gefunden. Ist es geladen? Versuch: \`ollama pull …\`. (${detail})`,
      );
    }
    throw new OllamaError(`Ollama antwortete mit HTTP ${res.status}. ${detail}`);
  }

  const data = (await res.json()) as { message?: { content?: string } };
  return data.message?.content ?? "";
}
