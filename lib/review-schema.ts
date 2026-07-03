import { z } from "zod";

// Struktur des KI-Monatsrückblicks (v0.5) — analog zu analysis-schema.ts:
// Zod = Laufzeit-Validierung + Quelle für Ollamas grammatik-erzwungenes JSON.
export const reviewSchema = z.object({
  summary: z.string(),
  themes: z.array(z.string()).min(1).max(8),
  emotionalCourse: z.string(),
  patterns: z.string(),
  progress: z.string(),
  valuesDevelopment: z.string(),
  recommendation: z.string(),
});

export type ReviewData = z.infer<typeof reviewSchema>;

export const reviewJsonSchema: Record<string, unknown> = (() => {
  const schema = z.toJSONSchema(reviewSchema) as Record<string, unknown>;
  delete schema.$schema;
  return schema;
})();
