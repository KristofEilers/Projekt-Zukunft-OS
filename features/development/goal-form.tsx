"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useMutation } from "convex/react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import { type Doc } from "@/convex/_generated/dataModel";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { GOAL_STATUS_LABELS, type GoalStatus } from "@/lib/types";

function toDateInput(ts?: number) {
  if (!ts) return "";
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function GoalFormDialog({
  trigger,
  goal,
}: {
  trigger: ReactNode;
  goal?: Doc<"goals">;
}) {
  const create = useMutation(api.goals.create);
  const update = useMutation(api.goals.update);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [status, setStatus] = useState<GoalStatus>("aktiv");

  useEffect(() => {
    if (!open) return;
    setTitle(goal?.title ?? "");
    setDescription(goal?.description ?? "");
    setTargetDate(toDateInput(goal?.targetDate));
    setStatus(goal?.status ?? "aktiv");
  }, [open, goal]);

  const submit = async () => {
    if (!title.trim()) {
      toast.error("Ein Titel ist nötig.");
      return;
    }
    setSaving(true);
    try {
      const ts = targetDate ? new Date(targetDate).getTime() : undefined;
      if (goal) {
        await update({
          id: goal._id,
          title: title.trim(),
          description,
          targetDate: ts,
          status,
        });
        toast.success("Ziel aktualisiert.");
      } else {
        await create({ title: title.trim(), description, targetDate: ts });
        toast.success("Ziel angelegt.");
      }
      setOpen(false);
    } catch {
      toast.error("Speichern fehlgeschlagen.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{goal ? "Ziel bearbeiten" : "Neues Ziel"}</DialogTitle>
          <DialogDescription>
            Positiv formuliert, im eigenen Einflussbereich, überprüfbar.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="goal-title">Titel</Label>
            <Input
              id="goal-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Was willst du erreichen?"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="goal-description">Beschreibung / Woran merke ich es?</Label>
            <Textarea
              id="goal-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Woran erkennst du, dass das Ziel erreicht ist?"
              className="min-h-20 resize-y"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="goal-date">Zieldatum (optional)</Label>
              <Input
                id="goal-date"
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
              />
            </div>
            {goal && (
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={status}
                  onValueChange={(v) => setStatus(v as GoalStatus)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(
                      Object.keys(GOAL_STATUS_LABELS) as GoalStatus[]
                    ).map((s) => (
                      <SelectItem key={s} value={s}>
                        {GOAL_STATUS_LABELS[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Abbrechen</Button>
          </DialogClose>
          <Button onClick={submit} disabled={saving}>
            {saving ? "Speichern…" : "Speichern"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
