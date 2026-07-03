import { NextResponse } from "next/server";
import { api } from "@/convex/_generated/api";
import { getConvexClient } from "@/lib/convex-server";
import { reviewSchema, reviewJsonSchema } from "@/lib/review-schema";
import { SYSTEM_PROMPT } from "@/lib/prompts/system";
import { buildReviewPrompt } from "@/lib/prompts/review";
import { ollamaChatJSON, OllamaError } from "@/lib/ollama/client";

export const runtime = "nodejs";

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

// Monatsrückblick (v0.5): Einträge eines Monats → strukturierter KI-Rückblick.
export async function POST(req: Request) {
  let month: string | undefined;
  try {
    ({ month } = (await req.json()) as { month?: string });
  } catch {
    return NextResponse.json({ error: "Ungültige Anfrage." }, { status: 400 });
  }
  if (!month || !/^\d{4}-\d{2}$/.test(month)) {
    return NextResponse.json(
      { error: "month fehlt (Format JJJJ-MM)." },
      { status: 400 },
    );
  }

  const convex = getConvexClient();
  const [entries, analyses, profile, settings] = await Promise.all([
    convex.query(api.entries.list, {}),
    convex.query(api.analyses.listAll, {}),
    convex.query(api.profile.get, {}),
    convex.query(api.settings.get, {}),
  ]);

  const [y, m] = month.split("-").map(Number);
  const start = new Date(y, m - 1, 1).getTime();
  const end = new Date(y, m, 1).getTime();
  const monthEntries = entries
    .filter((e) => e._creationTime >= start && e._creationTime < end)
    .sort((a, b) => a._creationTime - b._creationTime);

  if (monthEntries.length === 0) {
    return NextResponse.json(
      { error: `Keine Einträge im Monat ${month}.` },
      { status: 400 },
    );
  }

  const baseUrl = settings?.ollamaBaseUrl ?? "http://localhost:11434";
  const model = settings?.ollamaModel ?? "qwen3";
  const temperature = settings?.temperature ?? 0.4;
  const maxTokens = settings?.maxTokens ?? 1200;
  const language = settings?.language ?? "Deutsch";

  const user = buildReviewPrompt({
    month,
    entries: monthEntries,
    analyses,
    profile,
    language,
  });

  let raw = "";
  let lastError = "";
  let data: ReturnType<typeof reviewSchema.parse> | null = null;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      raw = await ollamaChatJSON({
        baseUrl,
        model,
        system: SYSTEM_PROMPT,
        user,
        schema: reviewJsonSchema,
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

    let candidate: unknown = null;
    try {
      candidate = JSON.parse(extractJson(raw));
    } catch {
      candidate = null;
    }
    const result = reviewSchema.safeParse(candidate);
    if (result.success) {
      data = result.data;
      break;
    }
    lastError = result.error.message;
  }

  if (data) {
    await convex.mutation(api.reviews.create, {
      month,
      ...data,
      rawOutput: raw,
      model,
      ok: true,
    });
    return NextResponse.json({ ok: true });
  }

  await convex.mutation(api.reviews.create, {
    month,
    summary: "",
    themes: [],
    emotionalCourse: "",
    patterns: "",
    progress: "",
    valuesDevelopment: "",
    recommendation: "",
    rawOutput: raw || lastError,
    model,
    ok: false,
  });

  return NextResponse.json({
    ok: false,
    error:
      "Die KI-Antwort war nicht sauber strukturiert. Die Rohausgabe wurde gespeichert.",
    kind: "parse",
  });
}
