"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useQuery, useMutation } from "convex/react";
import { Plus, Pencil, Trash2, Bot } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import { type Doc } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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

function RoleFormSheet({
  trigger,
  role,
}: {
  trigger: ReactNode;
  role?: Doc<"aiRoles">;
}) {
  const create = useMutation(api.roles.create);
  const update = useMutation(api.roles.update);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("");

  useEffect(() => {
    if (!open) return;
    setName(role?.name ?? "");
    setDescription(role?.description ?? "");
    setSystemPrompt(role?.systemPrompt ?? "");
  }, [open, role]);

  const submit = async () => {
    if (!name.trim() || !systemPrompt.trim()) {
      toast.error("Name und System-Prompt sind nötig.");
      return;
    }
    setSaving(true);
    try {
      if (role) {
        await update({
          id: role._id,
          name: name.trim(),
          description,
          systemPrompt,
        });
        toast.success("Rolle aktualisiert.");
      } else {
        await create({ name: name.trim(), description, systemPrompt });
        toast.success("Rolle angelegt.");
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
      <SheetContent className="flex w-full flex-col gap-0 sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>{role ? "Rolle bearbeiten" : "Neue KI-Rolle"}</SheetTitle>
          <SheetDescription>
            Der System-Prompt bestimmt Haltung und Fokus dieser Rolle. Die
            ethischen Grundsätze (keine Diagnosen, keine absoluten Wahrheiten)
            sollten Teil jedes Prompts bleiben.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="role-name">Name</Label>
            <Input
              id="role-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="z. B. Strategie-Sparring"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="role-description">Beschreibung</Label>
            <Textarea
              id="role-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Wofür ist diese Rolle da?"
              className="min-h-16 resize-y"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="role-prompt">System-Prompt</Label>
            <Textarea
              id="role-prompt"
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder="Du bist …"
              className="min-h-[320px] resize-y font-mono text-xs leading-relaxed"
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

// Promptverwaltung (v0.2) + KI-Team (v0.6): Rollen ansehen, anpassen, ergänzen.
export function RolesManager() {
  const roles = useQuery(api.roles.list);
  const remove = useMutation(api.roles.remove);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot className="size-4" />
          KI-Rollen & Prompts
        </CardTitle>
        <CardDescription>
          Dein KI-Team: Jede Rolle analysiert mit eigener Haltung. Prompts sind
          editierbar, eigene Rollen können ergänzt werden.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {(roles ?? []).map((r) => (
          <div
            key={r._id}
            className="flex items-start gap-3 rounded-md border px-3 py-2.5"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-medium">{r.name}</p>
                {r.isBuiltIn && (
                  <Badge variant="secondary" className="font-normal">
                    eingebaut
                  </Badge>
                )}
              </div>
              <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                {r.description}
              </p>
            </div>
            <div className="flex shrink-0 gap-1">
              <RoleFormSheet
                role={r}
                trigger={
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground"
                    aria-label={`${r.name} bearbeiten`}
                  >
                    <Pencil className="size-4" />
                  </Button>
                }
              />
              {!r.isBuiltIn && (
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-muted-foreground"
                      aria-label={`${r.name} löschen`}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Rolle löschen?</DialogTitle>
                      <DialogDescription>
                        „{r.name}“ wird endgültig gelöscht.
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <DialogClose asChild>
                        <Button variant="ghost">Abbrechen</Button>
                      </DialogClose>
                      <DialogClose asChild>
                        <Button
                          variant="destructive"
                          onClick={async () => {
                            await remove({ id: r._id });
                            toast.success("Rolle gelöscht.");
                          }}
                        >
                          Löschen
                        </Button>
                      </DialogClose>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </div>
        ))}

        <div className="pt-1">
          <RoleFormSheet
            trigger={
              <Button variant="outline" size="sm">
                <Plus className="size-4" />
                Neue Rolle
              </Button>
            }
          />
        </div>
      </CardContent>
    </Card>
  );
}
