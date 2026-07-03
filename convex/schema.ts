import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// createdAt kommt implizit über _creationTime von Convex.
// updatedAt setzen wir nur dort explizit, wo editiert wird.
export default defineSchema({
  entries: defineTable({
    title: v.string(),
    content: v.string(),
    type: v.union(
      v.literal("gedanke"),
      v.literal("situation"),
      v.literal("lernnotiz"),
      v.literal("entscheidung"),
      v.literal("selbstreflexion"),
      v.literal("beratungsfall"),
      v.literal("methode"),
      v.literal("erkenntnis"),
      v.literal("frage"),
      v.literal("praxisfall"),
    ),
    categoryId: v.optional(v.id("categories")),
    tags: v.array(v.string()),
    status: v.union(
      v.literal("entwurf"),
      v.literal("aktiv"),
      v.literal("archiviert"),
    ),
    updatedAt: v.number(),
  })
    .index("by_type", ["type"])
    .index("by_status", ["status"])
    .searchIndex("search_content", { searchField: "content" }),

  // Wissensverknüpfungen zwischen Einträgen (v0.2). Richtung: from → to.
  entryLinks: defineTable({
    fromId: v.id("entries"),
    toId: v.id("entries"),
  })
    .index("by_from", ["fromId"])
    .index("by_to", ["toId"]),

  analyses: defineTable({
    entryId: v.id("entries"),
    summary: v.string(),
    mainTheme: v.string(),
    emotionalState: v.string(),
    coreQuestion: v.string(),
    pattern: v.string(),
    need: v.string(),
    blindSpot: v.string(),
    nextStep: v.string(),
    suitableCategory: v.string(),
    relevance: v.string(),
    limits: v.string(),
    reflectionQuestions: v.array(v.string()),
    rawOutput: v.string(),
    model: v.string(),
    role: v.optional(v.string()), // Name der KI-Rolle, die analysiert hat
    ok: v.boolean(), // false => JSON-Parsing fehlgeschlagen, Fallback greift
  }).index("by_entry", ["entryId"]),

  // KI-Rollen inkl. editierbarer System-Prompts (v0.2 Promptverwaltung, v0.6 KI-Team)
  aiRoles: defineTable({
    slug: v.string(),
    name: v.string(),
    description: v.string(),
    systemPrompt: v.string(),
    isBuiltIn: v.boolean(),
    updatedAt: v.number(),
  }).index("by_slug", ["slug"]),

  // Singleton (eine Zeile)
  profile: defineTable({
    values: v.string(),
    interests: v.string(),
    strengths: v.string(),
    uncertainties: v.string(),
    learningGoals: v.string(),
    professionalDirection: v.string(),
    currentFocus: v.string(),
    preferredTone: v.string(),
    vision: v.string(),
    updatedAt: v.number(),
  }),

  // Singleton (eine Zeile)
  settings: defineTable({
    ollamaBaseUrl: v.string(),
    ollamaModel: v.string(),
    temperature: v.number(),
    maxTokens: v.number(),
    language: v.string(),
    theme: v.string(),
    updatedAt: v.number(),
  }),

  categories: defineTable({
    name: v.string(),
    description: v.string(),
    color: v.string(),
  }),

  tags: defineTable({
    name: v.string(),
  }).index("by_name", ["name"]),

  questions: defineTable({
    text: v.string(),
    category: v.string(), // eigene Fragen-Taxonomie, NICHT die Entry-Kategorien
    purpose: v.string(),
    depthLevel: v.union(
      v.literal("leicht"),
      v.literal("mittel"),
      v.literal("tief"),
    ),
    suitableFor: v.string(),
  }).index("by_category", ["category"]),

  methods: defineTable({
    name: v.string(),
    description: v.string(),
    goal: v.string(),
    useCase: v.string(),
    limits: v.string(),
    steps: v.array(v.string()),
  }),

  consultingCases: defineTable({
    title: v.string(),
    description: v.string(),
    clientContext: v.string(),
    goal: v.string(),
    currentSituation: v.string(),
    notes: v.string(),
    status: v.union(
      v.literal("offen"),
      v.literal("laufend"),
      v.literal("abgeschlossen"),
    ),
    // Beratungsprozess-Phase (v0.3)
    phase: v.optional(
      v.union(
        v.literal("auftragsklaerung"),
        v.literal("analyse"),
        v.literal("zielklaerung"),
        v.literal("intervention"),
        v.literal("abschluss"),
      ),
    ),
    updatedAt: v.number(),
  }),

  // Sitzungen / Gesprächsprotokolle je Fall (v0.3)
  sessions: defineTable({
    caseId: v.id("consultingCases"),
    date: v.number(),
    title: v.string(),
    goal: v.string(),
    protocol: v.string(),
    insights: v.string(),
    nextSteps: v.string(),
    phase: v.optional(
      v.union(
        v.literal("auftragsklaerung"),
        v.literal("analyse"),
        v.literal("zielklaerung"),
        v.literal("intervention"),
        v.literal("abschluss"),
      ),
    ),
    updatedAt: v.number(),
  }).index("by_case", ["caseId"]),

  // Fall ↔ Eintrag (v0.3 „zugehörige Einträge")
  caseEntryLinks: defineTable({
    caseId: v.id("consultingCases"),
    entryId: v.id("entries"),
  })
    .index("by_case", ["caseId"])
    .index("by_entry", ["entryId"]),

  // Lernpfad Phase 1 (v0.4). Single-User → done direkt am Datensatz.
  lessons: defineTable({
    order: v.number(),
    phase: v.number(),
    title: v.string(),
    content: v.string(),
    exercise: v.string(),
    reflection: v.string(),
    done: v.boolean(),
    completedAt: v.optional(v.number()),
  }).index("by_order", ["order"]),

  // Ziele (v0.5)
  goals: defineTable({
    title: v.string(),
    description: v.string(),
    targetDate: v.optional(v.number()),
    status: v.union(
      v.literal("aktiv"),
      v.literal("erreicht"),
      v.literal("verworfen"),
    ),
    updatedAt: v.number(),
  }),

  // KI-Monatsrückblicke (v0.5), append-only wie analyses
  reviews: defineTable({
    month: v.string(), // "YYYY-MM"
    summary: v.string(),
    themes: v.array(v.string()),
    emotionalCourse: v.string(),
    patterns: v.string(),
    progress: v.string(),
    valuesDevelopment: v.string(),
    recommendation: v.string(),
    rawOutput: v.string(),
    model: v.string(),
    ok: v.boolean(),
  }).index("by_month", ["month"]),
});
