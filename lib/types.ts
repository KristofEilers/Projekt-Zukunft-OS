import { type Doc } from "@/convex/_generated/dataModel";

// Frontend-Labels — von den Convex-Doc-Typen abgeleitet, damit sie mit dem
// Schema in Sync bleiben (fehlt ein Typ, meckert TypeScript hier).
export type EntryType = Doc<"entries">["type"];
export type EntryStatus = Doc<"entries">["status"];
export type CaseStatus = Doc<"consultingCases">["status"];
export type QuestionDepth = Doc<"questions">["depthLevel"];

export const ENTRY_TYPE_LABELS: Record<EntryType, string> = {
  gedanke: "Gedanke",
  situation: "Situation",
  lernnotiz: "Lernnotiz",
  entscheidung: "Entscheidung",
  selbstreflexion: "Selbstreflexion",
  beratungsfall: "Beratungsfall",
  methode: "Methode",
  erkenntnis: "Erkenntnis",
  frage: "Frage",
  praxisfall: "Praxisfall",
};

export const ENTRY_TYPE_ORDER: EntryType[] = [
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
];

export const ENTRY_STATUS_LABELS: Record<EntryStatus, string> = {
  entwurf: "Entwurf",
  aktiv: "Aktiv",
  archiviert: "Archiviert",
};

export const ENTRY_STATUS_ORDER: EntryStatus[] = ["entwurf", "aktiv", "archiviert"];

export const CASE_STATUS_LABELS: Record<CaseStatus, string> = {
  offen: "Offen",
  laufend: "Laufend",
  abgeschlossen: "Abgeschlossen",
};

export const CASE_STATUS_ORDER: CaseStatus[] = ["offen", "laufend", "abgeschlossen"];

export const QUESTION_DEPTH_LABELS: Record<QuestionDepth, string> = {
  leicht: "Leicht",
  mittel: "Mittel",
  tief: "Tief",
};

// Beratungsprozess (v0.3)
export type ProcessPhase = NonNullable<Doc<"consultingCases">["phase"]>;

export const PROCESS_PHASE_LABELS: Record<ProcessPhase, string> = {
  auftragsklaerung: "Auftragsklärung",
  analyse: "Analyse",
  zielklaerung: "Zielklärung",
  intervention: "Intervention",
  abschluss: "Abschluss",
};

export const PROCESS_PHASE_ORDER: ProcessPhase[] = [
  "auftragsklaerung",
  "analyse",
  "zielklaerung",
  "intervention",
  "abschluss",
];

// Ziele (v0.5)
export type GoalStatus = Doc<"goals">["status"];

export const GOAL_STATUS_LABELS: Record<GoalStatus, string> = {
  aktiv: "Aktiv",
  erreicht: "Erreicht",
  verworfen: "Verworfen",
};
