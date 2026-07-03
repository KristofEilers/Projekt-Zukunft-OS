import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Wissensverknüpfungen zwischen Einträgen (v0.2) inkl. Backlinks.

export const forEntry = query({
  args: { entryId: v.id("entries") },
  handler: async (ctx, { entryId }) => {
    const out = await ctx.db
      .query("entryLinks")
      .withIndex("by_from", (q) => q.eq("fromId", entryId))
      .collect();
    const back = await ctx.db
      .query("entryLinks")
      .withIndex("by_to", (q) => q.eq("toId", entryId))
      .collect();

    const outgoing = [];
    for (const l of out) {
      const entry = await ctx.db.get(l.toId);
      if (entry) outgoing.push({ linkId: l._id, entry });
    }
    const backlinks = [];
    for (const l of back) {
      const entry = await ctx.db.get(l.fromId);
      if (entry) backlinks.push({ linkId: l._id, entry });
    }
    return { outgoing, backlinks };
  },
});

export const add = mutation({
  args: { fromId: v.id("entries"), toId: v.id("entries") },
  handler: async (ctx, { fromId, toId }) => {
    if (fromId === toId) return null; // keine Selbst-Verknüpfung
    const existing = await ctx.db
      .query("entryLinks")
      .withIndex("by_from", (q) => q.eq("fromId", fromId))
      .collect();
    if (existing.some((l) => l.toId === toId)) return null; // Duplikat
    return ctx.db.insert("entryLinks", { fromId, toId });
  },
});

export const remove = mutation({
  args: { id: v.id("entryLinks") },
  handler: async (ctx, { id }) => ctx.db.delete(id),
});
