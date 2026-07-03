import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => ctx.db.query("methods").collect(),
});

const methodFields = {
  name: v.string(),
  description: v.string(),
  goal: v.string(),
  useCase: v.string(),
  limits: v.string(),
  steps: v.array(v.string()),
};

export const create = mutation({
  args: methodFields,
  handler: async (ctx, args) => ctx.db.insert("methods", args),
});

export const update = mutation({
  args: {
    id: v.id("methods"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    goal: v.optional(v.string()),
    useCase: v.optional(v.string()),
    limits: v.optional(v.string()),
    steps: v.optional(v.array(v.string())),
  },
  handler: async (ctx, { id, ...rest }) => {
    await ctx.db.patch(id, rest);
  },
});

export const remove = mutation({
  args: { id: v.id("methods") },
  handler: async (ctx, { id }) => ctx.db.delete(id),
});
