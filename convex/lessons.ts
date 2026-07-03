import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) =>
    ctx.db.query("lessons").withIndex("by_order").order("asc").collect(),
});

export const toggleDone = mutation({
  args: { id: v.id("lessons") },
  handler: async (ctx, { id }) => {
    const lesson = await ctx.db.get(id);
    if (!lesson) return;
    await ctx.db.patch(id, {
      done: !lesson.done,
      completedAt: lesson.done ? undefined : Date.now(),
    });
  },
});
