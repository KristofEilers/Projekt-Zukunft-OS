import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// KI-Rollen inkl. editierbarer System-Prompts (Promptverwaltung).

export const list = query({
  args: {},
  handler: async (ctx) => {
    const roles = await ctx.db.query("aiRoles").collect();
    // Standard-Rolle zuerst, danach eingebaute, danach eigene
    return roles.sort((a, b) => {
      if (a.slug === "standard") return -1;
      if (b.slug === "standard") return 1;
      if (a.isBuiltIn !== b.isBuiltIn) return a.isBuiltIn ? -1 : 1;
      return a.name.localeCompare(b.name, "de");
    });
  },
});

export const get = query({
  args: { id: v.id("aiRoles") },
  handler: async (ctx, { id }) => ctx.db.get(id),
});

function slugify(name: string) {
  return name
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const create = mutation({
  args: {
    name: v.string(),
    description: v.string(),
    systemPrompt: v.string(),
  },
  handler: async (ctx, args) =>
    ctx.db.insert("aiRoles", {
      ...args,
      slug: slugify(args.name) || "rolle",
      isBuiltIn: false,
      updatedAt: Date.now(),
    }),
});

export const update = mutation({
  args: {
    id: v.id("aiRoles"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    systemPrompt: v.optional(v.string()),
  },
  handler: async (ctx, { id, ...rest }) => {
    // Prompts auch bei eingebauten Rollen editierbar (Promptverwaltung),
    // der slug bleibt stabil, damit "standard" auffindbar bleibt.
    await ctx.db.patch(id, { ...rest, updatedAt: Date.now() });
  },
});

export const remove = mutation({
  args: { id: v.id("aiRoles") },
  handler: async (ctx, { id }) => {
    const role = await ctx.db.get(id);
    if (!role) return;
    if (role.isBuiltIn) {
      throw new Error("Eingebaute Rollen können nicht gelöscht werden.");
    }
    await ctx.db.delete(id);
  },
});
