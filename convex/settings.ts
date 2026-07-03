import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const get = query({
  args: {},
  handler: async (ctx) => ctx.db.query("settings").first(),
});

const settingsFields = {
  ollamaBaseUrl: v.string(),
  ollamaModel: v.string(),
  temperature: v.number(),
  maxTokens: v.number(),
  language: v.string(),
  theme: v.string(),
};

export const upsert = mutation({
  args: settingsFields,
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("settings").first();
    if (existing) {
      await ctx.db.patch(existing._id, { ...args, updatedAt: Date.now() });
      return existing._id;
    }
    return ctx.db.insert("settings", { ...args, updatedAt: Date.now() });
  },
});
