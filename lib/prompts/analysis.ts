import { type Doc } from "@/convex/_generated/dataModel";
import { ENTRY_TYPE_LABELS } from "@/lib/types";
import { serializeProfile } from "./profile-serializer";

export function buildAnalysisPrompt(input: {
  entry: Doc<"entries">;
  profile: Doc<"profile"> | null;
  categories: Doc<"categories">[];
  language: string;
}): string {
  const { entry, profile, categories, language } = input;
  const tone = profile?.preferredTone?.trim();
  const categoryNames = categories.map((c) => c.name).join(", ");

  return `Analysiere den folgenden Eintrag – nicht therapeutisch, sondern strukturierend, wertschätzend und reflektierend. Nutze den persönlichen Kontext der Nutzerin.

${tone ? `Bevorzugter Ton: ${tone}\n` : ""}Antwortsprache: ${language || "Deutsch"}.

Persönliches Profil:
${serializeProfile(profile)}

Eintragstyp: ${ENTRY_TYPE_LABELS[entry.type]}

Eintrag:
"""
${entry.content}
"""

Hinweise zum Ausfüllen:
- Wähle bei "suitableCategory" GENAU EINE Kategorie aus dieser Liste (exakter Wortlaut): ${categoryNames}
- "reflectionQuestions" enthält genau drei offene Reflexionsfragen.
- Formuliere Deutungen als Möglichkeiten, nicht als Fakten.
- Fülle alle Felder aus und antworte ausschließlich als JSON im vorgegebenen Schema.`;
}
