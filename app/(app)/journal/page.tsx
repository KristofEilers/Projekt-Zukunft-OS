"use client";

import { useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { Plus, NotebookPen, Download } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import { entriesToMarkdown, downloadMarkdown } from "@/lib/export";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EntryCard } from "@/features/entries/entry-card";
import { EntryFormSheet } from "@/features/entries/entry-form";
import { ENTRY_TYPE_LABELS, ENTRY_TYPE_ORDER } from "@/lib/types";

const ALL = "__all__";

export default function JournalPage() {
  const entries = useQuery(api.entries.list);
  const categories = useQuery(api.categories.list) ?? [];
  const [q, setQ] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>(ALL);
  const [catFilter, setCatFilter] = useState<string>(ALL);

  const catById = useMemo(
    () => new Map(categories.map((c) => [c._id, c])),
    [categories],
  );

  const filtered = useMemo(() => {
    if (!entries) return undefined;
    const needle = q.trim().toLowerCase();
    return entries.filter((e) => {
      if (typeFilter !== ALL && e.type !== typeFilter) return false;
      if (catFilter !== ALL && e.categoryId !== catFilter) return false;
      if (
        needle &&
        !`${e.title} ${e.content} ${e.tags.join(" ")}`
          .toLowerCase()
          .includes(needle)
      )
        return false;
      return true;
    });
  }, [entries, q, typeFilter, catFilter]);

  return (
    <>
      <PageHeader
        title="Journal"
        description="Alle Einträge – Gedanken, Situationen, Lernnotizen, Entscheidungen und mehr."
        action={
          <div className="flex gap-2">
            <Button
              variant="outline"
              disabled={!entries || entries.length === 0}
              onClick={() => {
                if (!entries) return;
                downloadMarkdown(
                  "journal-export.md",
                  entriesToMarkdown(entries, catById),
                );
                toast.success("Journal als Markdown exportiert.");
              }}
            >
              <Download className="size-4" />
              Export
            </Button>
            <EntryFormSheet
              trigger={
                <Button>
                  <Plus className="size-4" />
                  Neuer Eintrag
                </Button>
              }
            />
          </div>
        }
      />

      <div className="mb-6 flex flex-wrap gap-3">
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Suchen…"
          className="max-w-xs"
        />
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Alle Typen</SelectItem>
            {ENTRY_TYPE_ORDER.map((t) => (
              <SelectItem key={t} value={t}>
                {ENTRY_TYPE_LABELS[t]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={catFilter} onValueChange={setCatFilter}>
          <SelectTrigger className="w-[200px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Alle Kategorien</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c._id} value={c._id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filtered === undefined ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-28 w-full rounded-lg" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={NotebookPen}
          title={entries && entries.length === 0 ? "Noch keine Einträge" : "Keine Treffer"}
          description={
            entries && entries.length === 0
              ? "Leg deinen ersten Eintrag an – ein Gedanke genügt."
              : "Passe Suche oder Filter an."
          }
          action={
            entries && entries.length === 0 ? (
              <EntryFormSheet
                trigger={
                  <Button>
                    <Plus className="size-4" />
                    Neuer Eintrag
                  </Button>
                }
              />
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((e) => (
            <EntryCard
              key={e._id}
              entry={e}
              category={e.categoryId ? catById.get(e.categoryId) : undefined}
            />
          ))}
        </div>
      )}
    </>
  );
}
