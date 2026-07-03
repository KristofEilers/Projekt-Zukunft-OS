import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const get = query({
  args: {},
  handler: async (ctx) => ctx.db.query("profile").first(),
});

const profileFields = {
  values: v.string(),
  interests: v.string(),
  strengths: v.string(),
  uncertainties: v.string(),
  learningGoals: v.string(),
  professionalDirection: v.string(),
  currentFocus: v.string(),
  preferredTone: v.string(),
  vision: v.string(),
};

export const upsert = mutation({
  args: profileFields,
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("profile").first();
    if (existing) {
      await ctx.db.patch(existing._id, { ...args, updatedAt: Date.now() });
      return existing._id;
    }
    return ctx.db.insert("profile", { ...args, updatedAt: Date.now() });
  },
});
