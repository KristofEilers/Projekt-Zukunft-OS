import { v } from "convex/values";

// Zentrale Aufzählungen — Single Source of Truth für Entry-Typen, Status etc.
// Werden im Schema (explizit) und in Function-Args (über die Validatoren) genutzt.

export const ENTRY_TYPES = [
  "gedanke",
  "situation",
  "lernnotiz",
  "entscheidung",
  "selbstreflexion",
  "beratungsfall",
  "methode",
  "erkenntnis",
  "frage",
  "praxisfall",
] as const;

export const ENTRY_STATUSES = ["entwurf", "aktiv", "archiviert"] as const;
export const CASE_STATUSES = ["offen", "laufend", "abgeschlossen"] as const;
export const QUESTION_DEPTHS = ["leicht", "mittel", "tief"] as const;

// Beratungsprozess-Phasen (v0.3)
export const PROCESS_PHASES = [
  "auftragsklaerung",
  "analyse",
  "zielklaerung",
  "intervention",
  "abschluss",
] as const;

export const GOAL_STATUSES = ["aktiv", "erreicht", "verworfen"] as const;

export const entryTypeValidator = v.union(
  ...ENTRY_TYPES.map((t) => v.literal(t)),
);
export const entryStatusValidator = v.union(
  ...ENTRY_STATUSES.map((s) => v.literal(s)),
);
export const caseStatusValidator = v.union(
  ...CASE_STATUSES.map((s) => v.literal(s)),
);
export const questionDepthValidator = v.union(
  ...QUESTION_DEPTHS.map((d) => v.literal(d)),
);
export const processPhaseValidator = v.union(
  ...PROCESS_PHASES.map((p) => v.literal(p)),
);
export const goalStatusValidator = v.union(
  ...GOAL_STATUSES.map((s) => v.literal(s)),
);
