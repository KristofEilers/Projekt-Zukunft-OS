import { z } from "zod";

// Single Source of Truth für die KI-Analyse.
// Daraus wird (a) die Laufzeit-Validierung und (b) das JSON-Schema für Ollamas
// grammatik-erzwungene Ausgabe (`format`) abgeleitet.
export const analysisSchema = z.object({
  summary: z.string(),
  mainTheme: z.string(),
  emotionalState: z.string(),
  coreQuestion: z.string(),
  pattern: z.string(),
  need: z.string(),
  blindSpot: z.string(),
  reflectionQuestions: z.array(z.string()).length(3),
  nextStep: z.string(),
  suitableCategory: z.string(),
  relevance: z.string(),
  limits: z.string(),
});

export type AnalysisData = z.infer<typeof analysisSchema>;

// JSON-Schema für Ollama `format`. $schema-Feld entfernen (Ollama braucht es nicht).
export const analysisJsonSchema: Record<string, unknown> = (() => {
  const schema = z.toJSONSchema(analysisSchema) as Record<string, unknown>;
  delete schema.$schema;
  return schema;
})();
