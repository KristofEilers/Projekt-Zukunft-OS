"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation } from "convex/react";
import { Link2, Plus, X, CornerDownLeft } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { type Doc, type Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { EntryPicker } from "./entry-picker";
import { ENTRY_TYPE_LABELS } from "@/lib/types";

function LinkedEntryRow({
  entry,
  onRemove,
}: {
  entry: Doc<"entries">;
  onRemove?: () => void;
}) {
  return (
    <div className="flex items-center gap-2 rounded-md border px-3 py-2">
      <Badge variant="outline" className="shrink-0 font-normal">
        {ENTRY_TYPE_LABELS[entry.type]}
      </Badge>
      <Link
        href={`/journal/${entry._id}`}
        className="min-w-0 flex-1 truncate text-sm font-medium hover:underline"
      >
        {entry.title}
      </Link>
      {onRemove && (
        <button
          type="button"
          aria-label="Verknüpfung entfernen"
          onClick={onRemove}
          className="text-muted-foreground hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}

// Wissensverknüpfungen (v0.2): ausgehende Links + Backlinks eines Eintrags.
export function EntryLinksSection({ entryId }: { entryId: Id<"entries"> }) {
  const links = useQuery(api.links.forEntry, { entryId });
  const add = useMutation(api.links.add);
  const remove = useMutation(api.links.remove);
  const [pickerOpen, setPickerOpen] = useState(false);

  if (!links) return null;
  const { outgoing, backlinks } = links;

  return (
    <div className="mt-10">
      <Separator className="mb-6" />
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Link2 className="size-4" />
          Verknüpfungen
        </h2>
        <Button variant="outline" size="sm" onClick={() => setPickerOpen(true)}>
          <Plus className="size-4" />
          Verknüpfen
        </Button>
      </div>

      {outgoing.length === 0 && backlinks.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Noch keine Verknüpfungen. Verbinde diesen Eintrag mit verwandten
          Gedanken, Methoden oder Erkenntnissen.
        </p>
      ) : (
        <div className="space-y-5">
          {outgoing.length > 0 && (
            <div className="space-y-2">
              {outgoing.map(({ linkId, entry }) => (
                <LinkedEntryRow
                  key={linkId}
                  entry={entry}
                  onRemove={() => remove({ id: linkId })}
                />
              ))}
            </div>
          )}

          {backlinks.length > 0 && (
            <div className="space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                <CornerDownLeft className="size-3" />
                Verlinkt von
              </p>
              {backlinks.map(({ linkId, entry }) => (
                <LinkedEntryRow key={linkId} entry={entry} />
              ))}
            </div>
          )}
        </div>
      )}

      <EntryPicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        onSelect={(toId) => add({ fromId: entryId, toId })}
        excludeIds={[entryId, ...outgoing.map((o) => o.entry._id)]}
        title="Eintrag verknüpfen"
      />
    </div>
  );
}
