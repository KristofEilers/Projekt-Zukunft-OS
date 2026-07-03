import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { goalStatusValidator } from "./validators";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const goals = await ctx.db.query("goals").order("desc").collect();
    // aktive zuerst
    return goals.sort((a, b) => {
      if (a.status === b.status) return 0;
      if (a.status === "aktiv") return -1;
      if (b.status === "aktiv") return 1;
      return 0;
    });
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    targetDate: v.optional(v.number()),
  },
  handler: async (ctx, args) =>
    ctx.db.insert("goals", { ...args, status: "aktiv", updatedAt: Date.now() }),
});

export const update = mutation({
  args: {
    id: v.id("goals"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    targetDate: v.optional(v.number()),
    status: v.optional(goalStatusValidator),
  },
  handler: async (ctx, { id, ...rest }) => {
    await ctx.db.patch(id, { ...rest, updatedAt: Date.now() });
  },
});

export const remove = mutation({
  args: { id: v.id("goals") },
  handler: async (ctx, { id }) => ctx.db.delete(id),
});
