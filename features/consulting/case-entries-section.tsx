"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation } from "convex/react";
import { Link2, Plus, X } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { type Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { EntryPicker } from "@/features/entries/entry-picker";
import { ENTRY_TYPE_LABELS } from "@/lib/types";

// Zugehörige Einträge eines Beratungsfalls (v0.3)
export function CaseEntriesSection({
  caseId,
}: {
  caseId: Id<"consultingCases">;
}) {
  const linked = useQuery(api.cases.linkedEntries, { caseId });
  const link = useMutation(api.cases.linkEntry);
  const unlink = useMutation(api.cases.unlinkEntry);
  const [pickerOpen, setPickerOpen] = useState(false);

  if (!linked) return null;

  return (
    <div className="mt-10">
      <Separator className="mb-6" />
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Link2 className="size-4" />
          Zugehörige Einträge
        </h2>
        <Button variant="outline" size="sm" onClick={() => setPickerOpen(true)}>
          <Plus className="size-4" />
          Eintrag verknüpfen
        </Button>
      </div>

      {linked.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Noch keine Einträge verknüpft. Verbinde Journal-Einträge (Gedanken,
          Situationen, Erkenntnisse), die zu diesem Fall gehören.
        </p>
      ) : (
        <div className="space-y-2">
          {linked.map(({ linkId, entry }) => (
            <div
              key={linkId}
              className="flex items-center gap-2 rounded-md border px-3 py-2"
            >
              <Badge variant="outline" className="shrink-0 font-normal">
                {ENTRY_TYPE_LABELS[entry.type]}
              </Badge>
              <Link
                href={`/journal/${entry._id}`}
                className="min-w-0 flex-1 truncate text-sm font-medium hover:underline"
              >
                {entry.title}
              </Link>
              <button
                type="button"
                aria-label="Verknüpfung entfernen"
                onClick={() => unlink({ id: linkId })}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <EntryPicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        onSelect={(entryId) => link({ caseId, entryId })}
        excludeIds={linked.map((l) => l.entry._id)}
        title="Eintrag mit Fall verknüpfen"
      />
    </div>
  );
}
