"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useMutation } from "convex/react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import { type Doc, type Id } from "@/convex/_generated/dataModel";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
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
  PROCESS_PHASE_LABELS,
  PROCESS_PHASE_ORDER,
  type ProcessPhase,
} from "@/lib/types";

const NONE = "__none__";

function toDateInput(ts: number) {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function SessionFormSheet({
  trigger,
  caseId,
  session,
}: {
  trigger: ReactNode;
  caseId: Id<"consultingCases">;
  session?: Doc<"sessions">;
}) {
  const create = useMutation(api.sessions.create);
  const update = useMutation(api.sessions.update);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [date, setDate] = useState("");
  const [title, setTitle] = useState("");
  const [phase, setPhase] = useState<string>(NONE);
  const [goal, setGoal] = useState("");
  const [protocol, setProtocol] = useState("");
  const [insights, setInsights] = useState("");
  const [nextSteps, setNextSteps] = useState("");

  useEffect(() => {
    if (!open) return;
    setDate(toDateInput(session?.date ?? Date.now()));
    setTitle(session?.title ?? "");
    setPhase(session?.phase ?? NONE);
    setGoal(session?.goal ?? "");
    setProtocol(session?.protocol ?? "");
    setInsights(session?.insights ?? "");
    setNextSteps(session?.nextSteps ?? "");
  }, [open, session]);

  const submit = async () => {
    if (!title.trim()) {
      toast.error("Ein Titel ist nötig.");
      return;
    }
    const ts = date ? new Date(date).getTime() : Date.now();
    setSaving(true);
    try {
      const payload = {
        date: ts,
        title: title.trim(),
        goal,
        protocol,
        insights,
        nextSteps,
        phase: phase === NONE ? undefined : (phase as ProcessPhase),
      };
      if (session) {
        await update({ id: session._id, ...payload });
        toast.success("Sitzung aktualisiert.");
      } else {
        await create({ caseId, ...payload });
        toast.success("Sitzung angelegt.");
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
            {session ? "Sitzung bearbeiten" : "Neue Sitzung"}
          </SheetTitle>
          <SheetDescription>
            Gesprächsprotokoll, Erkenntnisse und nächste Schritte zu diesem Fall.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="session-date">Datum</Label>
              <Input
                id="session-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Prozessphase</Label>
              <Select value={phase} onValueChange={setPhase}>
                <SelectTrigger>
                  <SelectValue placeholder="Keine Phase" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>Keine Phase</SelectItem>
                  {PROCESS_PHASE_ORDER.map((p) => (
                    <SelectItem key={p} value={p}>
                      {PROCESS_PHASE_LABELS[p]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="session-title">Titel</Label>
            <Input
              id="session-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="z. B. Erstgespräch"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="session-goal">Ziel der Sitzung</Label>
            <Textarea
              id="session-goal"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="Was soll diese Sitzung erreichen?"
              className="min-h-16 resize-y"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="session-protocol">Gesprächsprotokoll</Label>
            <Textarea
              id="session-protocol"
              value={protocol}
              onChange={(e) => setProtocol(e.target.value)}
              placeholder="Verlauf, zentrale Aussagen, Beobachtungen…"
              className="min-h-32 resize-y"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="session-insights">Erkenntnisse</Label>
            <Textarea
              id="session-insights"
              value={insights}
              onChange={(e) => setInsights(e.target.value)}
              placeholder="Was ist klarer geworden?"
              className="min-h-20 resize-y"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="session-next">Nächste Schritte</Label>
            <Textarea
              id="session-next"
              value={nextSteps}
              onChange={(e) => setNextSteps(e.target.value)}
              placeholder="Was ist bis zur nächsten Sitzung zu tun?"
              className="min-h-20 resize-y"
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
