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

type FormState = {
  name: string;
  description: string;
  goal: string;
  useCase: string;
  limits: string;
  stepsText: string; // eine Zeile = ein Schritt
};

const EMPTY: FormState = {
  name: "",
  description: "",
  goal: "",
  useCase: "",
  limits: "",
  stepsText: "",
};

export function MethodFormSheet({
  trigger,
  method,
}: {
  trigger: ReactNode;
  method?: Doc<"methods">;
}) {
  const create = useMutation(api.methods.create);
  const update = useMutation(api.methods.update);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY);

  useEffect(() => {
    if (!open) return;
    setForm(
      method
        ? {
            name: method.name,
            description: method.description,
            goal: method.goal,
            useCase: method.useCase,
            limits: method.limits,
            stepsText: method.steps.join("\n"),
          }
        : EMPTY,
    );
  }, [open, method]);

  const set = (patch: Partial<FormState>) => setForm((f) => ({ ...f, ...patch }));

  const submit = async () => {
    if (!form.name.trim()) {
      toast.error("Ein Name ist nötig.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description,
        goal: form.goal,
        useCase: form.useCase,
        limits: form.limits,
        steps: form.stepsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (method) {
        await update({ id: method._id, ...payload });
        toast.success("Methode aktualisiert.");
      } else {
        await create(payload);
        toast.success("Methode angelegt.");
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
            {method ? "Methode bearbeiten" : "Neue Methode"}
          </SheetTitle>
          <SheetDescription>
            Ein Werkzeug für Beratung, Reflexion oder Change – mit Ziel, Grenzen
            und Ablauf.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="method-name">Name</Label>
            <Input
              id="method-name"
              value={form.name}
              onChange={(e) => set({ name: e.target.value })}
              placeholder="z. B. Reframing"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="method-description">Beschreibung</Label>
            <Textarea
              id="method-description"
              value={form.description}
              onChange={(e) => set({ description: e.target.value })}
              placeholder="Was ist das für eine Methode?"
              className="min-h-16 resize-y"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="method-goal">Ziel</Label>
            <Textarea
              id="method-goal"
              value={form.goal}
              onChange={(e) => set({ goal: e.target.value })}
              placeholder="Was soll sie bewirken?"
              className="min-h-16 resize-y"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="method-useCase">Einsatzgebiet</Label>
            <Textarea
              id="method-useCase"
              value={form.useCase}
              onChange={(e) => set({ useCase: e.target.value })}
              placeholder="Wann ist sie sinnvoll?"
              className="min-h-16 resize-y"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="method-limits">Grenzen</Label>
            <Textarea
              id="method-limits"
              value={form.limits}
              onChange={(e) => set({ limits: e.target.value })}
              placeholder="Wo trägt sie nicht?"
              className="min-h-16 resize-y"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="method-steps">Ablauf (eine Zeile pro Schritt)</Label>
            <Textarea
              id="method-steps"
              value={form.stepsText}
              onChange={(e) => set({ stepsText: e.target.value })}
              placeholder={"Situation beschreiben\nRessourcen sammeln\n…"}
              className="min-h-28 resize-y font-mono text-sm"
            />
          </div>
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
