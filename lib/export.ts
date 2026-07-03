import { type Doc } from "@/convex/_generated/dataModel";
import {
  ENTRY_TYPE_LABELS,
  ENTRY_STATUS_LABELS,
  CASE_STATUS_LABELS,
  PROCESS_PHASE_LABELS,
} from "./types";
import { formatDate, formatDateTime } from "./format";

// Markdown-Export (v0.3). Läuft komplett im Client — Daten sind lokal,
// eine Server-Route wäre nur Umweg.

export function downloadMarkdown(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function section(label: string, value: string): string {
  return value?.trim() ? `## ${label}\n\n${value.trim()}\n` : "";
}

export function caseToMarkdown(data: {
  case: Doc<"consultingCases">;
  sessions: Doc<"sessions">[];
  entries: Doc<"entries">[];
}): string {
  const { case: c, sessions, entries } = data;
  const parts: string[] = [];

  parts.push(`# Beratungsfall: ${c.title}\n`);
  parts.push(
    `> Status: ${CASE_STATUS_LABELS[c.status]}${
      c.phase ? ` · Phase: ${PROCESS_PHASE_LABELS[c.phase]}` : ""
    } · Erstellt: ${formatDate(c._creationTime)} · Aktualisiert: ${formatDate(c.updatedAt)}\n`,
  );
  parts.push(section("Beschreibung", c.description));
  parts.push(section("Kontext der Person", c.clientContext));
  parts.push(section("Ziel", c.goal));
  parts.push(section("Aktuelle Situation", c.currentSituation));
  parts.push(section("Notizen", c.notes));

  if (sessions.length > 0) {
    parts.push(`## Sitzungen (${sessions.length})\n`);
    for (const s of sessions) {
      parts.push(
        `### ${formatDate(s.date)} – ${s.title}${
          s.phase ? ` (${PROCESS_PHASE_LABELS[s.phase]})` : ""
        }\n`,
      );
      if (s.goal.trim()) parts.push(`**Ziel:** ${s.goal.trim()}\n`);
      if (s.protocol.trim())
        parts.push(`**Protokoll:**\n\n${s.protocol.trim()}\n`);
      if (s.insights.trim())
        parts.push(`**Erkenntnisse:**\n\n${s.insights.trim()}\n`);
      if (s.nextSteps.trim())
        parts.push(`**Nächste Schritte:**\n\n${s.nextSteps.trim()}\n`);
    }
  }

  if (entries.length > 0) {
    parts.push(`## Zugehörige Einträge (${entries.length})\n`);
    for (const e of entries) {
      parts.push(
        `### ${e.title} (${ENTRY_TYPE_LABELS[e.type]}, ${formatDate(e._creationTime)})\n\n${e.content.trim()}\n`,
      );
    }
  }

  return parts.filter(Boolean).join("\n");
}

export function entriesToMarkdown(
  entries: Doc<"entries">[],
  categoriesById: Map<string, Doc<"categories">>,
): string {
  const parts: string[] = [
    `# Journal-Export\n`,
    `> ${entries.length} Einträge · Exportiert am ${formatDateTime(Date.now())}\n`,
  ];
  for (const e of entries) {
    const cat = e.categoryId ? categoriesById.get(e.categoryId) : undefined;
    const meta = [
      ENTRY_TYPE_LABELS[e.type],
      ENTRY_STATUS_LABELS[e.status],
      cat?.name,
      e.tags.length ? e.tags.map((t) => `#${t}`).join(" ") : undefined,
      formatDate(e._creationTime),
    ]
      .filter(Boolean)
      .join(" · ");
    parts.push(`## ${e.title}\n\n> ${meta}\n\n${e.content.trim()}\n`);
  }
  return parts.join("\n");
}
