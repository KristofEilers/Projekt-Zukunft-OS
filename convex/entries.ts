import { query, mutation, type MutationCtx } from "./_generated/server";
import { v } from "convex/values";
import { entryTypeValidator, entryStatusValidator } from "./validators";

export const list = query({
  args: {},
  handler: async (ctx) => ctx.db.query("entries").order("desc").collect(),
});

export const get = query({
  args: { id: v.id("entries") },
  handler: async (ctx, { id }) => ctx.db.get(id),
});

export const recent = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, { limit }) =>
    ctx.db.query("entries").order("desc").take(limit ?? 5),
});

// Volltextsuche (v0.2): Search-Index auf content + Titel-Treffer.
// ponytail: Titel-Scan über collect() — bei persönlichem Datenvolumen völlig ok.
export const search = query({
  args: { term: v.string() },
  handler: async (ctx, { term }) => {
    const t = term.trim();
    if (!t) return [];
    const byContent = await ctx.db
      .query("entries")
      .withSearchIndex("search_content", (q) => q.search("content", t))
      .take(8);
    const all = await ctx.db.query("entries").collect();
    const lower = t.toLowerCase();
    const byTitle = all
      .filter((e) => e.title.toLowerCase().includes(lower))
      .slice(0, 8);

    const seen = new Set<string>();
    const merged = [];
    for (const e of [...byTitle, ...byContent]) {
      if (seen.has(e._id)) continue;
      seen.add(e._id);
      merged.push(e);
    }
    return merged.slice(0, 10);
  },
});

// Tags werden als string[] am Entry gespeichert; die tags-Tabelle ist nur
// eine Registry für Autocomplete. Beim Speichern neue Tags registrieren.
async function ensureTags(ctx: MutationCtx, tags: string[]) {
  for (const name of tags) {
    const clean = name.trim();
    if (!clean) continue;
    const existing = await ctx.db
      .query("tags")
      .withIndex("by_name", (q) => q.eq("name", clean))
      .unique();
    if (!existing) await ctx.db.insert("tags", { name: clean });
  }
}

export const create = mutation({
  args: {
    title: v.string(),
    content: v.string(),
    type: entryTypeValidator,
    categoryId: v.optional(v.id("categories")),
    tags: v.array(v.string()),
    status: v.optional(entryStatusValidator),
  },
  handler: async (ctx, args) => {
    const id = await ctx.db.insert("entries", {
      title: args.title,
      content: args.content,
      type: args.type,
      categoryId: args.categoryId,
      tags: args.tags,
      status: args.status ?? "aktiv",
      updatedAt: Date.now(),
    });
    await ensureTags(ctx, args.tags);
    return id;
  },
});

export const update = mutation({
  args: {
    id: v.id("entries"),
    title: v.optional(v.string()),
    content: v.optional(v.string()),
    type: v.optional(entryTypeValidator),
    categoryId: v.optional(v.id("categories")),
    tags: v.optional(v.array(v.string())),
    status: v.optional(entryStatusValidator),
  },
  handler: async (ctx, { id, ...rest }) => {
    await ctx.db.patch(id, { ...rest, updatedAt: Date.now() });
    if (rest.tags) await ensureTags(ctx, rest.tags);
  },
});

export const remove = mutation({
  args: { id: v.id("entries") },
  handler: async (ctx, { id }) => {
    // zugehörige Analysen mitlöschen
    const analyses = await ctx.db
      .query("analyses")
      .withIndex("by_entry", (q) => q.eq("entryId", id))
      .collect();
    for (const a of analyses) await ctx.db.delete(a._id);
    // Wissensverknüpfungen in beide Richtungen mitlöschen
    const out = await ctx.db
      .query("entryLinks")
      .withIndex("by_from", (q) => q.eq("fromId", id))
      .collect();
    const back = await ctx.db
      .query("entryLinks")
      .withIndex("by_to", (q) => q.eq("toId", id))
      .collect();
    for (const l of [...out, ...back]) await ctx.db.delete(l._id);
    // Fall-Verknüpfungen mitlöschen
    const caseLinks = await ctx.db
      .query("caseEntryLinks")
      .withIndex("by_entry", (q) => q.eq("entryId", id))
      .collect();
    for (const l of caseLinks) await ctx.db.delete(l._id);
    await ctx.db.delete(id);
  },
});
