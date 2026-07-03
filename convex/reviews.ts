import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// KI-Monatsrückblicke (v0.5). Append-only; pro Monat zählt der neueste.

export const list = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("reviews").order("desc").collect();
    // pro Monat nur den neuesten anzeigen
    const seen = new Set<string>();
    const latest = [];
    for (const r of all) {
      if (seen.has(r.month)) continue;
      seen.add(r.month);
      latest.push(r);
    }
    return latest.sort((a, b) => b.month.localeCompare(a.month));
  },
});

export const create = mutation({
  args: {
    month: v.string(),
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
  },
  handler: async (ctx, args) => ctx.db.insert("reviews", args),
});
