"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useMutation } from "convex/react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import { type Doc } from "@/convex/_generated/dataModel";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
  SheetFooter,
  SheetClose,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CASE_STATUS_LABELS,
  CASE_STATUS_ORDER,
  PROCESS_PHASE_LABELS,
  PROCESS_PHASE_ORDER,
  type CaseStatus,
  type ProcessPhase,
} from "@/lib/types";

const NO_PHASE = "__none__";

type FormState = {
  title: string;
  description: string;
  clientContext: string;
  goal: string;
  currentSituation: string;
  notes: string;
  status: CaseStatus;
  phase: string;
};

const EMPTY: FormState = {
  title: "",
  description: "",
  clientContext: "",
  goal: "",
  currentSituation: "",
  notes: "",
  status: "offen",
  phase: NO_PHASE,
};

const TEXTAREAS: { key: keyof FormState; label: string; placeholder: string }[] = [
  { key: "description", label: "Beschreibung", placeholder: "Worum geht es in diesem Fall?" },
  { key: "clientContext", label: "Kontext der Person", placeholder: "Relevanter Hintergrund…" },
  { key: "goal", label: "Ziel", placeholder: "Was soll erreicht werden?" },
  { key: "currentSituation", label: "Aktuelle Situation", placeholder: "Wo steht es gerade?" },
  { key: "notes", label: "Notizen", placeholder: "Weitere Gedanken…" },
];

export function CaseFormSheet({
  trigger,
  caseItem,
}: {
  trigger: ReactNode;
  caseItem?: Doc<"consultingCases">;
}) {
  const create = useMutation(api.cases.create);
  const update = useMutation(api.cases.update);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY);

  useEffect(() => {
    if (!open) return;
    if (caseItem) {
      setForm({
        title: caseItem.title,
        description: caseItem.description,
        clientContext: caseItem.clientContext,
        goal: caseItem.goal,
        currentSituation: caseItem.currentSituation,
        notes: caseItem.notes,
        status: caseItem.status,
        phase: caseItem.phase ?? NO_PHASE,
      });
    } else {
      setForm(EMPTY);
    }
  }, [open, caseItem]);

  const set = (patch: Partial<FormState>) => setForm((f) => ({ ...f, ...patch }));

  const submit = async () => {
    if (!form.title.trim()) {
      toast.error("Ein Titel ist nötig.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        phase:
          form.phase === NO_PHASE ? undefined : (form.phase as ProcessPhase),
      };
      if (caseItem) {
        await update({ id: caseItem._id, ...payload });
        toast.success("Fall aktualisiert.");
      } else {
        await create(payload);
        toast.success("Fall angelegt.");
      }
      setOpen(false);
    } catch {
      toast.error("Speichern fehlgeschlagen.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent className="flex w-full flex-col gap-0 sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>
            {caseItem ? "Fall bearbeiten" : "Neuer Beratungsfall"}
          </SheetTitle>
          <SheetDescription>
            Grundstruktur zur Vorbereitung. Sitzungen und Verknüpfungen folgen in
            späteren Versionen.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="case-title">Titel</Label>
            <Input
              id="case-title"
              value={form.title}
              onChange={(e) => set({ title: e.target.value })}
              placeholder="Kurzbezeichnung des Falls"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) => set({ status: v as CaseStatus })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CASE_STATUS_ORDER.map((s) => (
                    <SelectItem key={s} value={s}>
                      {CASE_STATUS_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Prozessphase</Label>
              <Select
                value={form.phase}
                onValueChange={(v) => set({ phase: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Keine Phase" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_PHASE}>Keine Phase</SelectItem>
                  {PROCESS_PHASE_ORDER.map((p) => (
                    <SelectItem key={p} value={p}>
                      {PROCESS_PHASE_LABELS[p]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {TEXTAREAS.map((t) => (
            <div key={t.key} className="space-y-2">
              <Label htmlFor={`case-${t.key}`}>{t.label}</Label>
              <Textarea
                id={`case-${t.key}`}
                value={form[t.key] as string}
                onChange={(e) => set({ [t.key]: e.target.value })}
                placeholder={t.placeholder}
                className="min-h-20 resize-y"
              />
            </div>
          ))}
        </div>

        <SheetFooter className="flex-row justify-end gap-2">
          <SheetClose asChild>
            <Button variant="ghost">Abbrechen</Button>
          </SheetClose>
          <Button onClick={submit} disabled={saving}>
            {saving ? "Speichern…" : "Speichern"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
