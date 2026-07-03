import { NextResponse } from "next/server";
import { api } from "@/convex/_generated/api";
import { type Id } from "@/convex/_generated/dataModel";
import { getConvexClient } from "@/lib/convex-server";
import { analysisSchema, analysisJsonSchema } from "@/lib/analysis-schema";
import { SYSTEM_PROMPT } from "@/lib/prompts/system";
import { buildAnalysisPrompt } from "@/lib/prompts/analysis";
import { ollamaChatJSON, OllamaError } from "@/lib/ollama/client";

export const runtime = "nodejs";

// Entfernt Denk-Blöcke, Code-Zäune und Rauschen um das eigentliche JSON.
function extractJson(text: string): string {
  let t = text.trim();
  t = t.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) t = fence[1].trim();
  const first = t.indexOf("{");
  const last = t.lastIndexOf("}");
  if (first !== -1 && last !== -1 && last > first) t = t.slice(first, last + 1);
  return t;
}

function safeJsonParse(s: string): unknown | null {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  let entryId: string | undefined;
  let roleId: string | undefined;
  try {
    ({ entryId, roleId } = (await req.json()) as {
      entryId?: string;
      roleId?: string;
    });
  } catch {
    return NextResponse.json({ error: "Ungültige Anfrage." }, { status: 400 });
  }
  if (!entryId) {
    return NextResponse.json({ error: "entryId fehlt." }, { status: 400 });
  }

  const convex = getConvexClient();
  const [entry, profile, settings, categories, role] = await Promise.all([
    convex.query(api.entries.get, { id: entryId as Id<"entries"> }),
    convex.query(api.profile.get, {}),
    convex.query(api.settings.get, {}),
    convex.query(api.categories.list, {}),
    roleId
      ? convex.query(api.roles.get, { id: roleId as Id<"aiRoles"> })
      : Promise.resolve(null),
  ]);

  if (!entry) {
    return NextResponse.json({ error: "Eintrag nicht gefunden." }, { status: 404 });
  }

  const baseUrl = settings?.ollamaBaseUrl ?? "http://localhost:11434";
  const model = settings?.ollamaModel ?? "qwen3";
  const temperature = settings?.temperature ?? 0.4;
  const maxTokens = settings?.maxTokens ?? 1200;
  const language = settings?.language ?? "Deutsch";

  // Rollen-Prompt (v0.2/v0.6): gewählte Rolle überschreibt den Standard-Prompt.
  const systemPrompt = role?.systemPrompt ?? SYSTEM_PROMPT;
  const roleName = role?.name;

  const user = buildAnalysisPrompt({ entry, profile, categories, language });

  // Bis zu 2 Versuche: grammatik-erzwungenes JSON + Zod-Validierung.
  let raw = "";
  let lastError = "";
  let data: ReturnType<typeof analysisSchema.parse> | null = null;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      raw = await ollamaChatJSON({
        baseUrl,
        model,
        system: systemPrompt,
        user,
        schema: analysisJsonSchema,
        temperature,
        maxTokens,
      });
    } catch (e) {
      const message =
        e instanceof OllamaError
          ? e.message
          : "Ollama nicht erreichbar. Läuft der Dienst?";
      return NextResponse.json({ error: message, kind: "ollama" }, { status: 502 });
    }

    const candidate = safeJsonParse(extractJson(raw));
    const result = analysisSchema.safeParse(candidate);
    if (result.success) {
      data = result.data;
      break;
    }
    lastError = result.error.message;
  }

  if (data) {
    await convex.mutation(api.analyses.create, {
      entryId: entry._id,
      ...data,
      rawOutput: raw,
      model,
      role: roleName,
      ok: true,
    });
    return NextResponse.json({ ok: true });
  }

  // Fallback: Rohausgabe speichern, ok:false → UI zeigt Rohtext + Hinweis.
  await convex.mutation(api.analyses.create, {
    entryId: entry._id,
    summary: "",
    mainTheme: "",
    emotionalState: "",
    coreQuestion: "",
    pattern: "",
    need: "",
    blindSpot: "",
    nextStep: "",
    suitableCategory: "",
    relevance: "",
    limits: "",
    reflectionQuestions: [],
    rawOutput: raw || lastError,
    model,
    role: roleName,
    ok: false,
  });

  return NextResponse.json({
    ok: false,
    error: "Die KI-Antwort war nicht sauber strukturiert. Die Rohausgabe wurde gespeichert.",
    kind: "parse",
  });
}
