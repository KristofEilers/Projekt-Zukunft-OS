"use client";

import { useState, type ReactNode } from "react";
import { useQuery } from "convex/react";
import { Sparkles, RefreshCw, Loader2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import { type Doc, type Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDateTime } from "@/lib/format";

export function AnalysisSection({ entryId }: { entryId: Id<"entries"> }) {
  const latest = useQuery(api.analyses.latestForEntry, { entryId });
  const roles = useQuery(api.roles.list) ?? [];
  const [roleId, setRoleId] = useState<string>("");
  const [running, setRunning] = useState(false);

  // Standard-Rolle als Default, sobald geladen
  const effectiveRoleId =
    roleId || roles.find((r) => r.slug === "standard")?._id || "";

  const analyze = async () => {
    setRunning(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entryId, roleId: effectiveRoleId || undefined }),
      });
      const result = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        toast.error(result.error ?? "Analyse fehlgeschlagen.");
      } else if (result.ok === false) {
        toast.warning(result.error ?? "Antwort war nicht sauber strukturiert.");
      } else {
        toast.success("Analyse erstellt.");
      }
    } catch {
      toast.error("Analyse fehlgeschlagen.");
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="mt-10">
      <Separator className="mb-6" />
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold">KI-Analyse</h2>
        <div className="flex items-center gap-2">
          {roles.length > 0 && (
            <Select value={effectiveRoleId} onValueChange={setRoleId}>
              <SelectTrigger size="sm" className="w-[210px]">
                <SelectValue placeholder="Rolle wählen" />
              </SelectTrigger>
              <SelectContent>
                {roles.map((r) => (
                  <SelectItem key={r._id} value={r._id}>
                    {r.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Button
            onClick={analyze}
            disabled={running}
            variant={latest ? "outline" : "default"}
            size="sm"
          >
          {running ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Analysiert…
            </>
          ) : latest ? (
            <>
              <RefreshCw className="size-4" />
              Neu analysieren
            </>
          ) : (
            <>
              <Sparkles className="size-4" />
              Analysieren
            </>
          )}
          </Button>
        </div>
      </div>

      {running && (
        <p className="mb-4 text-sm text-muted-foreground">
          Die lokale KI denkt nach – das kann ~20–40 s dauern. Du kannst das
          Fenster offen lassen.
        </p>
      )}

      {latest === undefined ? null : latest === null ? (
        !running && (
          <p className="text-sm text-muted-foreground">
            Noch keine Analyse. Starte sie mit „Analysieren“ – die KI
            strukturiert, spiegelt, zeigt mögliche Muster und schlägt einen
            nächsten Schritt vor.
          </p>
        )
      ) : latest.ok ? (
        <AnalysisView analysis={latest} />
      ) : (
        <Alert variant="destructive">
          <AlertTriangle className="size-4" />
          <AlertTitle>Antwort war nicht strukturiert</AlertTitle>
          <AlertDescription className="space-y-2">
            <p>
              Das Modell hat kein sauberes JSON geliefert (nach einem erneuten
              Versuch). Hier die Rohausgabe – oft hilft „Neu analysieren“ oder
              ein anderes Modell in den Einstellungen.
            </p>
            <pre className="max-h-64 w-full overflow-auto whitespace-pre-wrap rounded bg-muted p-3 text-xs text-foreground">
              {latest.rawOutput || "(leer)"}
            </pre>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <div className="text-sm leading-relaxed text-foreground/90">{children}</div>
    </div>
  );
}

function AnalysisView({ analysis }: { analysis: Doc<"analyses"> }) {
  return (
    <div className="space-y-6">
      <p className="text-xs text-muted-foreground">
        Erstellt {formatDateTime(analysis._creationTime)} · Modell{" "}
        {analysis.model}
        {analysis.role ? <> · Rolle {analysis.role}</> : null}
      </p>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <Field label="Zusammenfassung">{analysis.summary}</Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Hauptthema">{analysis.mainTheme}</Field>
            <Field label="Emotionale Lage">{analysis.emotionalState}</Field>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Mögliche Kernfrage">{analysis.coreQuestion}</Field>
        <Field label="Erkennbares Muster">{analysis.pattern}</Field>
        <Field label="Mögliches Bedürfnis">{analysis.need}</Field>
        <Field label="Möglicher blinder Fleck">{analysis.blindSpot}</Field>
      </div>

      <Card className="border-primary/20 bg-accent/30">
        <CardContent className="space-y-4 pt-6">
          <Field label="Drei Reflexionsfragen">
            <ul className="list-disc space-y-1 pl-4">
              {analysis.reflectionQuestions.map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ul>
          </Field>
          <Field label="Konkreter nächster Schritt">{analysis.nextStep}</Field>
        </CardContent>
      </Card>

      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Passende Kategorie">{analysis.suitableCategory}</Field>
        <Field label="Relevanz">{analysis.relevance}</Field>
        <Field label="Grenzen der Interpretation">{analysis.limits}</Field>
      </div>
    </div>
  );
}
