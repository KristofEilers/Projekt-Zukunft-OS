"use client";

import { useEffect, useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { Info } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

type ProfileKey =
  | "values"
  | "interests"
  | "strengths"
  | "uncertainties"
  | "learningGoals"
  | "professionalDirection"
  | "currentFocus"
  | "preferredTone"
  | "vision";

const FIELDS: { key: ProfileKey; label: string; placeholder: string }[] = [
  { key: "values", label: "Werte", placeholder: "Was dir wirklich wichtig ist…" },
  { key: "interests", label: "Interessen", placeholder: "Themen, die dich beschäftigen…" },
  { key: "strengths", label: "Stärken", placeholder: "Worauf du bauen kannst…" },
  { key: "uncertainties", label: "Unsicherheiten", placeholder: "Wo du noch schwankst…" },
  { key: "learningGoals", label: "Lernziele", placeholder: "Was du wirklich verstehen willst…" },
  { key: "professionalDirection", label: "Berufliche Richtung", placeholder: "Wohin es beruflich gehen soll…" },
  { key: "currentFocus", label: "Aktueller Fokus", placeholder: "Woran du gerade arbeitest…" },
  { key: "preferredTone", label: "Bevorzugter Ton der KI", placeholder: "z. B. ruhig, klar, wertschätzend, nicht belehrend…" },
  { key: "vision", label: "Persönliche Vision", placeholder: "Das größere Bild…" },
];

type FormState = Record<ProfileKey, string>;

export default function ProfilPage() {
  const profile = useQuery(api.profile.get);
  const upsert = useMutation(api.profile.upsert);
  const [form, setForm] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile && !form) {
      setForm({
        values: profile.values,
        interests: profile.interests,
        strengths: profile.strengths,
        uncertainties: profile.uncertainties,
        learningGoals: profile.learningGoals,
        professionalDirection: profile.professionalDirection,
        currentFocus: profile.currentFocus,
        preferredTone: profile.preferredTone,
        vision: profile.vision,
      });
    }
  }, [profile, form]);

  const save = async () => {
    if (!form) return;
    setSaving(true);
    try {
      await upsert(form);
      toast.success("Profil gespeichert.");
    } catch {
      toast.error("Speichern fehlgeschlagen.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Profil"
        description="Dein persönlicher Kontext – fließt automatisch in jede KI-Analyse ein."
        action={
          <Button onClick={save} disabled={!form || saving}>
            {saving ? "Speichern…" : "Speichern"}
          </Button>
        }
      />

      <Card className="mb-8">
        <CardContent className="flex gap-3 pt-6 text-sm text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0" />
          <p>
            Diese Angaben werden bei jeder Analyse automatisch berücksichtigt. Je
            klarer dein Profil, desto passender spiegelt die KI. Du kannst Felder
            leer lassen – leere Felder werden im Prompt weggelassen.
          </p>
        </CardContent>
      </Card>

      {!form ? (
        <div className="space-y-6">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-20 w-full" />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {FIELDS.map((f) => (
            <div key={f.key} className="space-y-2">
              <Label htmlFor={`profile-${f.key}`}>{f.label}</Label>
              <Textarea
                id={`profile-${f.key}`}
                value={form[f.key]}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                placeholder={f.placeholder}
                className="min-h-20 resize-y"
              />
            </div>
          ))}
          <div className="flex justify-end">
            <Button onClick={save} disabled={saving}>
              {saving ? "Speichern…" : "Speichern"}
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
