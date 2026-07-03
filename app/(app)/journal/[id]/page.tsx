"use client";

import { use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import { type Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { EntryFormSheet } from "@/features/entries/entry-form";
import { EntryLinksSection } from "@/features/entries/entry-links";
import { AnalysisSection } from "@/features/analysis/analysis-section";
import { ENTRY_TYPE_LABELS, ENTRY_STATUS_LABELS } from "@/lib/types";
import { formatDateTime } from "@/lib/format";

export default function EntryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const entryId = id as Id<"entries">;
  const entry = useQuery(api.entries.get, { id: entryId });
  const categories = useQuery(api.categories.list) ?? [];
  const remove = useMutation(api.entries.remove);
  const router = useRouter();

  if (entry === undefined) {
    return <div className="text-sm text-muted-foreground">Lädt…</div>;
  }

  if (entry === null) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Dieser Eintrag existiert nicht (mehr).
        </p>
        <Button variant="outline" asChild>
          <Link href="/journal">Zurück zum Journal</Link>
        </Button>
      </div>
    );
  }

  const category = entry.categoryId
    ? categories.find((c) => c._id === entry.categoryId)
    : undefined;

  const onDelete = async () => {
    await remove({ id: entryId });
    toast.success("Eintrag gelöscht.");
    router.push("/journal");
  };

  return (
    <>
      <Link
        href="/journal"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Zurück zum Journal
      </Link>

      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">{ENTRY_TYPE_LABELS[entry.type]}</Badge>
            {category && (
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <span
                  className="size-2 rounded-full"
                  style={{ backgroundColor: category.color }}
                />
                {category.name}
              </span>
            )}
            <Badge variant="secondary" className="font-normal">
              {ENTRY_STATUS_LABELS[entry.status]}
            </Badge>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {entry.title}
          </h1>
          <p className="text-xs text-muted-foreground">
            Erstellt {formatDateTime(entry._creationTime)} · Aktualisiert{" "}
            {formatDateTime(entry.updatedAt)}
          </p>
        </div>

        <div className="flex shrink-0 gap-2">
          <EntryFormSheet
            entry={entry}
            trigger={
              <Button variant="outline" size="sm">
                <Pencil className="size-4" />
                Bearbeiten
              </Button>
            }
          />
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm" className="text-muted-foreground">
                <Trash2 className="size-4" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Eintrag löschen?</DialogTitle>
                <DialogDescription>
                  Der Eintrag und seine Analysen werden endgültig gelöscht. Das
                  lässt sich nicht rückgängig machen.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="ghost">Abbrechen</Button>
                </DialogClose>
                <Button variant="destructive" onClick={onDelete}>
                  Löschen
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {entry.tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1">
          {entry.tags.map((t) => (
            <Badge key={t} variant="secondary" className="font-normal">
              #{t}
            </Badge>
          ))}
        </div>
      )}

      <div className="mt-6 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
        {entry.content}
      </div>

      <EntryLinksSection entryId={entryId} />

      <AnalysisSection entryId={entryId} />
    </>
  );
}
