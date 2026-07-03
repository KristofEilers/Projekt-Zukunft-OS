"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { useTheme } from "next-themes";
import {
  CheckCircle2,
  XCircle,
  Loader2,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RolesManager } from "@/features/settings/roles-manager";

type Health = { ok: boolean; models: string[]; error?: string };
type FormState = {
  ollamaBaseUrl: string;
  ollamaModel: string;
  temperature: string;
  maxTokens: string;
  language: string;
};

export default function EinstellungenPage() {
  const settings = useQuery(api.settings.get);
  const upsert = useMutation(api.settings.upsert);
  const { theme, setTheme } = useTheme();

  const [form, setForm] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [health, setHealth] = useState<Health | null>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (settings && !form) {
      setForm({
        ollamaBaseUrl: settings.ollamaBaseUrl,
        ollamaModel: settings.ollamaModel,
        temperature: String(settings.temperature),
        maxTokens: String(settings.maxTokens),
        language: settings.language,
      });
    }
  }, [settings, form]);

  const set = (patch: Partial<FormState>) =>
    setForm((f) => (f ? { ...f, ...patch } : f));

  const check = useCallback(async (baseUrl: string) => {
    setChecking(true);
    setHealth(null);
    try {
      const res = await fetch("/api/ollama/health", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ baseUrl }),
      });
      setHealth((await res.json()) as Health);
    } catch {
      setHealth({ ok: false, models: [], error: "Anfrage fehlgeschlagen" });
    } finally {
      setChecking(false);
    }
  }, []);

  // Modelle einmalig automatisch laden, sobald die Einstellungen da sind.
  const autoChecked = useRef(false);
  useEffect(() => {
    if (form && !autoChecked.current) {
      autoChecked.current = true;
      check(form.ollamaBaseUrl);
    }
  }, [form, check]);

  const save = async () => {
    if (!form) return;
    const temperature = Number(form.temperature);
    const maxTokens = Number(form.maxTokens);
    if (Number.isNaN(temperature) || temperature < 0 || temperature > 2) {
      toast.error("Temperatur muss zwischen 0 und 2 liegen.");
      return;
    }
    if (!Number.isInteger(maxTokens) || maxTokens < 128) {
      toast.error("Max Tokens muss ganzzahlig und mindestens 128 sein.");
      return;
    }
    setSaving(true);
    try {
      await upsert({
        ollamaBaseUrl: form.ollamaBaseUrl.trim(),
        ollamaModel: form.ollamaModel.trim(),
        temperature,
        maxTokens,
        language: form.language,
        theme: theme ?? "system",
      });
      toast.success("Einstellungen gespeichert.");
    } catch {
      toast.error("Speichern fehlgeschlagen.");
    } finally {
      setSaving(false);
    }
  };

  // Optionen = installierte Modelle + aktuell gewähltes (damit nie leer/verloren).
  const modelOptions = form
    ? Array.from(
        new Set([...(health?.models ?? []), form.ollamaModel].filter(Boolean)),
      )
    : [];

  const modelMissing =
    health?.ok &&
    form &&
    form.ollamaModel &&
    !health.models.includes(form.ollamaModel);

  if (!form) {
    return (
      <>
        <PageHeader title="Einstellungen" />
        <Skeleton className="h-64 w-full" />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Einstellungen"
        description="Ollama-Verbindung, Modell-Parameter und Darstellung."
        action={
          <Button onClick={save} disabled={saving}>
            {saving ? "Speichern…" : "Speichern"}
          </Button>
        }
      />

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Ollama</CardTitle>
            <CardDescription>
              Lokale KI-Schnittstelle. Standard: http://localhost:11434
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="baseUrl">Base URL</Label>
              <Input
                id="baseUrl"
                value={form.ollamaBaseUrl}
                onChange={(e) => set({ ollamaBaseUrl: e.target.value })}
                placeholder="http://localhost:11434"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="model">Modell</Label>
              <div className="flex gap-2">
                <Select
                  value={form.ollamaModel}
                  onValueChange={(v) => set({ ollamaModel: v })}
                >
                  <SelectTrigger id="model" className="flex-1">
                    <SelectValue placeholder="Modell wählen" />
                  </SelectTrigger>
                  <SelectContent>
                    {modelOptions.map((m) => (
                      <SelectItem key={m} value={m}>
                        {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => check(form.ollamaBaseUrl)}
                  disabled={checking}
                  aria-label="Modelle neu laden"
                  title="Modelle aus Ollama neu laden"
                >
                  <RefreshCw
                    className={checking ? "size-4 animate-spin" : "size-4"}
                  />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Liste stammt aus deiner lokalen Ollama-Installation. Fehlt ein
                Modell, hol es per <code className="rounded bg-muted px-1">ollama pull …</code>{" "}
                und lade neu.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => check(form.ollamaBaseUrl)}
                disabled={checking}
              >
                {checking ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Prüfe…
                  </>
                ) : (
                  "Verbindung prüfen"
                )}
              </Button>

              {health &&
                (health.ok ? (
                  <span className="inline-flex items-center gap-1.5 text-sm text-green-600 dark:text-green-500">
                    <CheckCircle2 className="size-4" />
                    Verbunden · {health.models.length} Modell(e)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-sm text-destructive">
                    <XCircle className="size-4" />
                    Nicht erreichbar{health.error ? ` (${health.error})` : ""}
                  </span>
                ))}
            </div>

            {health?.ok && health.models.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {health.models.map((m) => (
                  <Badge key={m} variant="secondary" className="font-normal">
                    {m}
                  </Badge>
                ))}
              </div>
            )}

            {modelMissing && (
              <p className="inline-flex items-center gap-1.5 text-sm text-amber-600 dark:text-amber-500">
                <AlertTriangle className="size-4" />
                Modell „{form.ollamaModel}“ ist nicht installiert. Hol es mit{" "}
                <code className="rounded bg-muted px-1">
                  ollama pull {form.ollamaModel}
                </code>
                .
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Modell-Parameter</CardTitle>
            <CardDescription>
              Temperatur steuert die Kreativität, Max Tokens die Antwortlänge
              (Ollama: num_predict).
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="temperature">Temperatur (0–2)</Label>
              <Input
                id="temperature"
                type="number"
                step="0.1"
                min="0"
                max="2"
                value={form.temperature}
                onChange={(e) => set({ temperature: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxTokens">Max Tokens</Label>
              <Input
                id="maxTokens"
                type="number"
                step="64"
                min="128"
                value={form.maxTokens}
                onChange={(e) => set({ maxTokens: e.target.value })}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Allgemein</CardTitle>
            <CardDescription>
              Antwortsprache der KI und Darstellung der App.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Antwortsprache der KI</Label>
              <Select
                value={form.language}
                onValueChange={(v) => set({ language: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Deutsch">Deutsch</SelectItem>
                  <SelectItem value="English">English</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Darstellung</Label>
              <Select value={theme ?? "system"} onValueChange={setTheme}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="system">System</SelectItem>
                  <SelectItem value="light">Hell</SelectItem>
                  <SelectItem value="dark">Dunkel</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <RolesManager />
      </div>
    </>
  );
}
