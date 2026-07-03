import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { caseStatusValidator, processPhaseValidator } from "./validators";

export const list = query({
  args: {},
  handler: async (ctx) =>
    ctx.db.query("consultingCases").order("desc").collect(),
});

export const get = query({
  args: { id: v.id("consultingCases") },
  handler: async (ctx, { id }) => ctx.db.get(id),
});

export const create = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    clientContext: v.string(),
    goal: v.string(),
    currentSituation: v.string(),
    notes: v.string(),
    status: v.optional(caseStatusValidator),
    phase: v.optional(processPhaseValidator),
  },
  handler: async (ctx, args) =>
    ctx.db.insert("consultingCases", {
      ...args,
      status: args.status ?? "offen",
      updatedAt: Date.now(),
    }),
});

export const update = mutation({
  args: {
    id: v.id("consultingCases"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    clientContext: v.optional(v.string()),
    goal: v.optional(v.string()),
    currentSituation: v.optional(v.string()),
    notes: v.optional(v.string()),
    status: v.optional(caseStatusValidator),
    phase: v.optional(processPhaseValidator),
  },
  handler: async (ctx, { id, ...rest }) => {
    await ctx.db.patch(id, { ...rest, updatedAt: Date.now() });
  },
});

export const remove = mutation({
  args: { id: v.id("consultingCases") },
  handler: async (ctx, { id }) => {
    // Sitzungen und Eintrag-Verknüpfungen mitlöschen
    const sessions = await ctx.db
      .query("sessions")
      .withIndex("by_case", (q) => q.eq("caseId", id))
      .collect();
    for (const s of sessions) await ctx.db.delete(s._id);
    const links = await ctx.db
      .query("caseEntryLinks")
      .withIndex("by_case", (q) => q.eq("caseId", id))
      .collect();
    for (const l of links) await ctx.db.delete(l._id);
    await ctx.db.delete(id);
  },
});

// --- Fall ↔ Eintrag (v0.3 „zugehörige Einträge") ---

export const linkedEntries = query({
  args: { caseId: v.id("consultingCases") },
  handler: async (ctx, { caseId }) => {
    const links = await ctx.db
      .query("caseEntryLinks")
      .withIndex("by_case", (q) => q.eq("caseId", caseId))
      .collect();
    const result = [];
    for (const l of links) {
      const entry = await ctx.db.get(l.entryId);
      if (entry) result.push({ linkId: l._id, entry });
    }
    return result;
  },
});

export const linkEntry = mutation({
  args: { caseId: v.id("consultingCases"), entryId: v.id("entries") },
  handler: async (ctx, { caseId, entryId }) => {
    const existing = await ctx.db
      .query("caseEntryLinks")
      .withIndex("by_case", (q) => q.eq("caseId", caseId))
      .collect();
    if (existing.some((l) => l.entryId === entryId)) return null;
    return ctx.db.insert("caseEntryLinks", { caseId, entryId });
  },
});

export const unlinkEntry = mutation({
  args: { id: v.id("caseEntryLinks") },
  handler: async (ctx, { id }) => ctx.db.delete(id),
});

// --- Export (v0.3): alles zu einem Fall in einem Rutsch ---

export const exportData = query({
  args: { id: v.id("consultingCases") },
  handler: async (ctx, { id }) => {
    const caseDoc = await ctx.db.get(id);
    if (!caseDoc) return null;
    const sessions = await ctx.db
      .query("sessions")
      .withIndex("by_case", (q) => q.eq("caseId", id))
      .collect();
    const links = await ctx.db
      .query("caseEntryLinks")
      .withIndex("by_case", (q) => q.eq("caseId", id))
      .collect();
    const entries = [];
    for (const l of links) {
      const entry = await ctx.db.get(l.entryId);
      if (entry) entries.push(entry);
    }
    return {
      case: caseDoc,
      sessions: sessions.sort((a, b) => a.date - b.date),
      entries,
    };
  },
});
