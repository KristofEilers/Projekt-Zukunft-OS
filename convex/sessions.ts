import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { processPhaseValidator } from "./validators";

// Sitzungen / Gesprächsprotokolle je Beratungsfall (v0.3).

export const listForCase = query({
  args: { caseId: v.id("consultingCases") },
  handler: async (ctx, { caseId }) => {
    const sessions = await ctx.db
      .query("sessions")
      .withIndex("by_case", (q) => q.eq("caseId", caseId))
      .collect();
    return sessions.sort((a, b) => b.date - a.date);
  },
});

const sessionFields = {
  date: v.number(),
  title: v.string(),
  goal: v.string(),
  protocol: v.string(),
  insights: v.string(),
  nextSteps: v.string(),
  phase: v.optional(processPhaseValidator),
};

export const create = mutation({
  args: { caseId: v.id("consultingCases"), ...sessionFields },
  handler: async (ctx, args) =>
    ctx.db.insert("sessions", { ...args, updatedAt: Date.now() }),
});

export const update = mutation({
  args: {
    id: v.id("sessions"),
    date: v.optional(v.number()),
    title: v.optional(v.string()),
    goal: v.optional(v.string()),
    protocol: v.optional(v.string()),
    insights: v.optional(v.string()),
    nextSteps: v.optional(v.string()),
    phase: v.optional(processPhaseValidator),
  },
  handler: async (ctx, { id, ...rest }) => {
    await ctx.db.patch(id, { ...rest, updatedAt: Date.now() });
  },
});

export const remove = mutation({
  args: { id: v.id("sessions") },
  handler: async (ctx, { id }) => ctx.db.delete(id),
});
