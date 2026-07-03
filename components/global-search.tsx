"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "convex/react";
import { Search } from "lucide-react";
import { api } from "@/convex/_generated/api";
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
import { formatDate } from "@/lib/format";

// Globale Volltextsuche (v0.2). Öffnet mit ⌘K / Strg+K.
export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");
  const router = useRouter();

  const results = useQuery(
    api.entries.search,
    term.trim() ? { term } : "skip",
  );

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const select = (id: string) => {
    setOpen(false);
    setTerm("");
    router.push(`/journal/${id}`);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mx-3 mb-2 flex items-center gap-2 rounded-md border bg-background px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent/50"
      >
        <Search className="size-3.5" />
        Suchen…
        <kbd className="ml-auto rounded border bg-muted px-1 font-mono text-[10px]">
          ⌘K
        </kbd>
      </button>

      <CommandDialog
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (!o) setTerm("");
        }}
        title="Suche"
        description="Einträge im Journal durchsuchen"
      >
        {/* Ergebnisse kommen vom Server (Volltext) – cmdk-Filter aus */}
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Einträge durchsuchen…"
            value={term}
            onValueChange={setTerm}
          />
          <CommandList>
            <CommandEmpty>
              {term.trim() ? "Keine Treffer." : "Tippe, um zu suchen…"}
            </CommandEmpty>
            {(results ?? []).map((e) => (
              <CommandItem
                key={e._id}
                value={e._id}
                onSelect={() => select(e._id)}
              >
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <Badge variant="outline" className="shrink-0 font-normal">
                    {ENTRY_TYPE_LABELS[e.type]}
                  </Badge>
                  <span className="truncate">{e.title}</span>
                  <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                    {formatDate(e._creationTime)}
                  </span>
                </div>
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
