"use client";

import { use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { ArrowLeft, Pencil, Trash2, Download } from "lucide-react";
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
import { CaseFormSheet } from "@/features/consulting/case-form";
import { SessionsSection } from "@/features/consulting/sessions-section";
import { CaseEntriesSection } from "@/features/consulting/case-entries-section";
import { CASE_STATUS_LABELS, PROCESS_PHASE_LABELS } from "@/lib/types";
import { formatDateTime } from "@/lib/format";
import { caseToMarkdown, downloadMarkdown } from "@/lib/export";

function Section({ label, value }: { label: string; value: string }) {
  if (!value?.trim()) return null;
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
        {value}
      </p>
    </div>
  );
}

export default function CaseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const caseId = id as Id<"consultingCases">;
  const item = useQuery(api.cases.get, { id: caseId });
  const exportData = useQuery(api.cases.exportData, { id: caseId });
  const remove = useMutation(api.cases.remove);
  const router = useRouter();

  const onExport = () => {
    if (!exportData) return;
    const safeName = exportData.case.title
      .toLowerCase()
      .replace(/[^a-zä-ü0-9]+/gi, "-")
      .replace(/^-+|-+$/g, "");
    downloadMarkdown(
      `beratungsfall-${safeName || "export"}.md`,
      caseToMarkdown(exportData),
    );
    toast.success("Fall als Markdown exportiert.");
  };

  if (item === undefined) {
    return <div className="text-sm text-muted-foreground">Lädt…</div>;
  }
  if (item === null) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Dieser Fall existiert nicht (mehr).
        </p>
        <Button variant="outline" asChild>
          <Link href="/beratungsfaelle">Zurück zu den Fällen</Link>
        </Button>
      </div>
    );
  }

  const onDelete = async () => {
    await remove({ id: caseId });
    toast.success("Fall gelöscht.");
    router.push("/beratungsfaelle");
  };

  return (
    <>
      <Link
        href="/beratungsfaelle"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Zurück zu den Fällen
      </Link>

      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="font-normal">
              {CASE_STATUS_LABELS[item.status]}
            </Badge>
            {item.phase && (
              <Badge variant="outline" className="font-normal">
                Phase: {PROCESS_PHASE_LABELS[item.phase]}
              </Badge>
            )}
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">{item.title}</h1>
          <p className="text-xs text-muted-foreground">
            Erstellt {formatDateTime(item._creationTime)} · Aktualisiert{" "}
            {formatDateTime(item.updatedAt)}
          </p>
        </div>

        <div className="flex shrink-0 gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onExport}
            disabled={!exportData}
          >
            <Download className="size-4" />
            Export
          </Button>
          <CaseFormSheet
            caseItem={item}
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
                <DialogTitle>Fall löschen?</DialogTitle>
                <DialogDescription>
                  Der Fall wird endgültig gelöscht. Das lässt sich nicht
                  rückgängig machen.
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

      <div className="mt-8 space-y-6">
        <Section label="Beschreibung" value={item.description} />
        <Section label="Kontext der Person" value={item.clientContext} />
        <Section label="Ziel" value={item.goal} />
        <Section label="Aktuelle Situation" value={item.currentSituation} />
        <Section label="Notizen" value={item.notes} />
      </div>

      <SessionsSection caseId={caseId} />

      <CaseEntriesSection caseId={caseId} />
    </>
  );
}
