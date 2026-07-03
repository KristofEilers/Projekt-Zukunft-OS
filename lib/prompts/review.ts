import { type Doc } from "@/convex/_generated/dataModel";
import { ENTRY_TYPE_LABELS } from "@/lib/types";
import { serializeProfile } from "./profile-serializer";

const MAX_ENTRIES = 30;
const EXCERPT = 350;

// Baut den User-Prompt für den Monatsrückblick (v0.5).
export function buildReviewPrompt(input: {
  month: string; // "YYYY-MM"
  entries: Doc<"entries">[];
  analyses: Doc<"analyses">[];
  profile: Doc<"profile"> | null;
  language: string;
}): string {
  const { month, entries, analyses, profile, language } = input;

  const themesByEntry = new Map<string, string>();
  for (const a of analyses) {
    if (a.ok && a.mainTheme && !themesByEntry.has(a.entryId)) {
      themesByEntry.set(a.entryId, a.mainTheme);
    }
  }

  const capped = entries.slice(0, MAX_ENTRIES);
  const lines = capped.map((e) => {
    const day = new Date(e._creationTime).getDate();
    const theme = themesByEntry.get(e._id);
    const excerpt =
      e.content.length > EXCERPT ? `${e.content.slice(0, EXCERPT)}…` : e.content;
    return `- [${day}.] (${ENTRY_TYPE_LABELS[e.type]}) ${e.title}${
      theme ? ` — Analyse-Thema: ${theme}` : ""
    }\n  ${excerpt.replace(/\n+/g, " ")}`;
  });

  const dropped = entries.length - capped.length;

  return `Erstelle einen Monatsrückblick für ${month} auf Basis der folgenden Journal-Einträge der Nutzerin. Blicke auf den Monat als Ganzes: Entwicklung, wiederkehrende Muster, emotionale Linie, Werte in Bewegung.

Antwortsprache: ${language || "Deutsch"}.

Persönliches Profil:
${serializeProfile(profile)}

Einträge des Monats (${entries.length} gesamt${dropped > 0 ? `, die ersten ${MAX_ENTRIES} gezeigt` : ""}):
${lines.join("\n")}

Hinweise zum Ausfüllen:
- "summary": 3–5 Sätze, die den Monat als Ganzes würdigen.
- "themes": 3–6 zentrale Themen des Monats als kurze Stichworte.
- "emotionalCourse": die emotionale Linie des Monats als Möglichkeit beschrieben, nicht als Diagnose.
- "patterns": wiederkehrende Denk- oder Verhaltensmuster, vorsichtig formuliert.
- "progress": Wo ist erkennbare Entwicklung oder Lernfortschritt sichtbar?
- "valuesDevelopment": Welche Werte scheinen in Bewegung oder besonders präsent?
- "recommendation": ein konkreter, freundlicher Impuls für den kommenden Monat.
- Formuliere Deutungen als Möglichkeiten. Fülle alle Felder aus und antworte ausschließlich als JSON im vorgegebenen Schema.`;
}
