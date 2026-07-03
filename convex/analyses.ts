import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const listForEntry = query({
  args: { entryId: v.id("entries") },
  handler: async (ctx, { entryId }) =>
    ctx.db
      .query("analyses")
      .withIndex("by_entry", (q) => q.eq("entryId", entryId))
      .order("desc")
      .collect(),
});

export const latestForEntry = query({
  args: { entryId: v.id("entries") },
  handler: async (ctx, { entryId }) =>
    ctx.db
      .query("analyses")
      .withIndex("by_entry", (q) => q.eq("entryId", entryId))
      .order("desc")
      .first(),
});

export const recent = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, { limit }) => {
    const analyses = await ctx.db
      .query("analyses")
      .order("desc")
      .take(limit ?? 5);
    return Promise.all(
      analyses.map(async (a) => ({ ...a, entry: await ctx.db.get(a.entryId) })),
    );
  },
});

// Für die Entwicklungsanalyse (v0.5): alle Analysen.
export const listAll = query({
  args: {},
  handler: async (ctx) => ctx.db.query("analyses").order("desc").collect(),
});

// Wird von der Next.js-Server-Route nach dem Ollama-Aufruf geschrieben.
export const create = mutation({
  args: {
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
    role: v.optional(v.string()),
    ok: v.boolean(),
  },
  handler: async (ctx, args) => ctx.db.insert("analyses", args),
});
