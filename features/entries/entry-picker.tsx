"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { type Id } from "@/convex/_generated/dataModel";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";
import { ENTRY_TYPE_LABELS } from "@/lib/types";

// Wiederverwendbarer Eintrags-Wähler (für Wissensverknüpfungen und Fall-Zuordnung).
// Client-seitiges cmdk-Filtern über alle Einträge — bei persönlichem Datenvolumen ok.
export function EntryPicker({
  open,
  onOpenChange,
  onSelect,
  excludeIds = [],
  title = "Eintrag wählen",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (entryId: Id<"entries">) => void;
  excludeIds?: string[];
  title?: string;
}) {
  const entries = useQuery(api.entries.list) ?? [];
  const excluded = new Set(excludeIds);
  const selectable = entries.filter((e) => !excluded.has(e._id));

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description="Eintrag suchen und auswählen"
    >
      <Command>
        <CommandInput placeholder="Eintrag suchen…" />
        <CommandList>
          <CommandEmpty>Keine Einträge gefunden.</CommandEmpty>
          {selectable.map((e) => (
            <CommandItem
              key={e._id}
              value={`${e.title} ${e.tags.join(" ")}`}
              onSelect={() => {
                onSelect(e._id);
                onOpenChange(false);
              }}
            >
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <Badge variant="outline" className="shrink-0 font-normal">
                  {ENTRY_TYPE_LABELS[e.type]}
                </Badge>
                <span className="truncate">{e.title}</span>
              </div>
            </CommandItem>
          ))}
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
