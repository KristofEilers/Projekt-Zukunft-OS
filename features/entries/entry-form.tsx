"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useMutation, useQuery } from "convex/react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import { type Doc, type Id } from "@/convex/_generated/dataModel";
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
import { TagInput } from "./tag-input";
import {
  ENTRY_TYPE_LABELS,
  ENTRY_TYPE_ORDER,
  ENTRY_STATUS_LABELS,
  ENTRY_STATUS_ORDER,
  type EntryType,
  type EntryStatus,
} from "@/lib/types";

const NONE = "__none__";

export function EntryFormSheet({
  trigger,
  entry,
}: {
  trigger: ReactNode;
  entry?: Doc<"entries">;
}) {
  const categories = useQuery(api.categories.list) ?? [];
  const tags = useQuery(api.tags.list) ?? [];
  const create = useMutation(api.entries.create);
  const update = useMutation(api.entries.update);

  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<EntryType>("gedanke");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<EntryStatus>("aktiv");
  const [categoryId, setCategoryId] = useState<string>(NONE);
  const [entryTags, setEntryTags] = useState<string[]>([]);

  // Felder beim Öffnen (neu vs. bearbeiten) initialisieren
  useEffect(() => {
    if (!open) return;
    if (entry) {
      setTitle(entry.title);
      setType(entry.type);
      setContent(entry.content);
      setStatus(entry.status);
      setCategoryId(entry.categoryId ?? NONE);
      setEntryTags(entry.tags);
    } else {
      setTitle("");
      setType("gedanke");
      setContent("");
      setStatus("aktiv");
      setCategoryId(NONE);
      setEntryTags([]);
    }
  }, [open, entry]);

  const submit = async () => {
    if (!title.trim() || !content.trim()) {
      toast.error("Titel und Inhalt dürfen nicht leer sein.");
      return;
    }
    setSaving(true);
    try {
      const categoryArg =
        categoryId === NONE ? undefined : (categoryId as Id<"categories">);
      if (entry) {
        await update({
          id: entry._id,
          title: title.trim(),
          content,
          type,
          status,
          categoryId: categoryArg,
          tags: entryTags,
        });
        toast.success("Eintrag aktualisiert.");
      } else {
        await create({
          title: title.trim(),
          content,
          type,
          status,
          categoryId: categoryArg,
          tags: entryTags,
        });
        toast.success("Eintrag erstellt.");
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
          <SheetTitle>{entry ? "Eintrag bearbeiten" : "Neuer Eintrag"}</SheetTitle>
          <SheetDescription>
            Halte einen Gedanken, eine Situation oder eine Erkenntnis fest.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="entry-title">Titel</Label>
            <Input
              id="entry-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Worum geht es?"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Typ</Label>
              <Select value={type} onValueChange={(v) => setType(v as EntryType)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ENTRY_TYPE_ORDER.map((t) => (
                    <SelectItem key={t} value={t}>
                      {ENTRY_TYPE_LABELS[t]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={status}
                onValueChange={(v) => setStatus(v as EntryStatus)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ENTRY_STATUS_ORDER.map((s) => (
                    <SelectItem key={s} value={s}>
                      {ENTRY_STATUS_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Kategorie</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger>
                <SelectValue placeholder="Keine Kategorie" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>Keine Kategorie</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c._id} value={c._id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="entry-content">Inhalt</Label>
            <Textarea
              id="entry-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Schreib frei heraus…"
              className="min-h-[220px] resize-y"
            />
          </div>

          <div className="space-y-2">
            <Label>Tags</Label>
            <TagInput
              value={entryTags}
              onChange={setEntryTags}
              suggestions={tags.map((t) => t.name)}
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
