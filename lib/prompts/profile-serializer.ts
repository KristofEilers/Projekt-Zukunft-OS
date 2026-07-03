import { type Doc } from "@/convex/_generated/dataModel";

// Serialisiert das persönliche Profil als kompakten, lesbaren Block für Prompts.
export function serializeProfile(profile: Doc<"profile"> | null): string {
  if (!profile) return "(kein Profil hinterlegt)";
  const fields: [string, string][] = [
    ["Werte", profile.values],
    ["Interessen", profile.interests],
    ["Stärken", profile.strengths],
    ["Unsicherheiten", profile.uncertainties],
    ["Lernziele", profile.learningGoals],
    ["Berufliche Richtung", profile.professionalDirection],
    ["Aktueller Fokus", profile.currentFocus],
    ["Vision", profile.vision],
  ];
  const lines = fields
    .filter(([, v]) => v && v.trim())
    .map(([k, v]) => `- ${k}: ${v.trim()}`);
  return lines.length ? lines.join("\n") : "(Profil ist noch leer)";
}
