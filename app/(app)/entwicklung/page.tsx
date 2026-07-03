"use client";

import { useMemo, useState } from "react";
import { useQuery, useMutation } from "convex/react";
import {
  Plus,
  Pencil,
  Trash2,
  Target,
  TrendingUp,
  CalendarRange,
  Loader2,
  AlertTriangle,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import { type Doc } from "@/convex/_generated/dataModel";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import { GoalFormDialog } from "@/features/development/goal-form";
import {
  ENTRY_TYPE_LABELS,
  GOAL_STATUS_LABELS,
} from "@/lib/types";
import { formatDate } from "@/lib/format";

// ---------- kleine Balken-Statistik (ponytail: Divs statt Chart-Lib) ----------

function BarRow({
  label,
  count,
  max,
}: {
  label: string;
  count: number;
  max: number;
}) {
  const pct = max > 0 ? Math.max(4, Math.round((count / max) * 100)) : 0;
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="w-40 shrink-0 truncate text-muted-foreground">
        {label}
      </span>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary/70"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-8 shrink-0 text-right tabular-nums">{count}</span>
    </div>
  );
}

function topCounts(values: string[], limit: number): [string, number][] {
  const map = new Map<string, number>();
  for (const raw of values) {
    const key = raw.trim();
    if (!key) continue;
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit);
}

function monthKey(ts: number) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

const MONTH_FMT = new Intl.DateTimeFormat("de-DE", {
  month: "long",
  year: "numeric",
});

function monthLabel(key: string) {
  const [y, m] = key.split("-").map(Number);
  return MONTH_FMT.format(new Date(y, m - 1, 1));
}

// ---------- Muster über Zeit ----------

function PatternsSection({
  entries,
  analyses,
}: {
  entries: Doc<"entries">[];
  analyses: Doc<"analyses">[];
}) {
  const perMonth = useMemo(() => {
    const counts = new Map<string, number>();
    for (const e of entries) {
      const k = monthKey(e._creationTime);
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-6);
  }, [entries]);

  const themes = useMemo(
    () => topCounts(analyses.filter((a) => a.ok).map((a) => a.mainTheme), 8),
    [analyses],
  );

  const types = useMemo(
    () => topCounts(entries.map((e) => ENTRY_TYPE_LABELS[e.type]), 10),
    [entries],
  );

  const maxMonth = Math.max(0, ...perMonth.map(([, c]) => c));
  const maxTheme = Math.max(0, ...themes.map(([, c]) => c));
  const maxType = Math.max(0, ...types.map(([, c]) => c));

  return (
    <section className="space-y-4">
      <h2 className="flex items-center gap-2 text-lg font-semibold">
        <TrendingUp className="size-4" />
        Muster über Zeit
      </h2>

      {entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Noch keine Daten. Muster entstehen, sobald Einträge und Analysen
          zusammenkommen.
        </p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Einträge pro Monat
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {perMonth.map(([k, c]) => (
                <BarRow key={k} label={monthLabel(k)} count={c} max={maxMonth} />
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Verteilung nach Typ
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {types.map(([k, c]) => (
                <BarRow key={k} label={k} count={c} max={maxType} />
              ))}
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Häufige Analyse-Themen
              </CardTitle>
              <CardDescription>
                Hauptthemen aus allen KI-Analysen – wiederkehrende Themen deuten
                auf Muster.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {themes.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Noch keine Analysen vorhanden.
                </p>
              ) : (
                themes.map(([k, c]) => (
                  <BarRow key={k} label={k} count={c} max={maxTheme} />
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </section>
  );
}

// ---------- Ziele ----------

function GoalsSection() {
  const goals = useQuery(api.goals.list);
  const remove = useMutation(api.goals.remove);
  const update = useMutation(api.goals.update);

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Target className="size-4" />
          Ziele
        </h2>
        <GoalFormDialog
          trigger={
            <Button variant="outline" size="sm">
              <Plus className="size-4" />
              Neues Ziel
            </Button>
          }
        />
      </div>

      {goals === undefined ? (
        <Skeleton className="h-20 w-full rounded-lg" />
      ) : goals.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Noch keine Ziele. Formuliere, woran du arbeiten willst – positiv und
          überprüfbar.
        </p>
      ) : (
        <div className="space-y-2">
          {goals.map((g) => (
            <div
              key={g._id}
              className="flex items-start gap-3 rounded-md border px-3 py-2.5"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p
                    className={
                      g.status === "aktiv"
                        ? "text-sm font-medium"
                        : "text-sm font-medium text-muted-foreground line-through decoration-muted-foreground/40"
                    }
                  >
                    {g.title}
                  </p>
                  <Badge
                    variant={g.status === "aktiv" ? "outline" : "secondary"}
                    className="font-normal"
                  >
                    {GOAL_STATUS_LABELS[g.status]}
                  </Badge>
                  {g.targetDate && (
                    <span className="text-xs text-muted-foreground">
                      bis {formatDate(g.targetDate)}
                    </span>
                  )}
                </div>
                {g.description.trim() && (
                  <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                    {g.description}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {g.status === "aktiv" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground"
                    onClick={async () => {
                      await update({ id: g._id, status: "erreicht" });
                      toast.success("Ziel als erreicht markiert.");
                    }}
                  >
                    Erreicht
                  </Button>
                )}
                <GoalFormDialog
                  goal={g}
                  trigger={
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-muted-foreground"
                      aria-label="Ziel bearbeiten"
                    >
                      <Pencil className="size-4" />
                    </Button>
                  }
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground"
                  aria-label="Ziel löschen"
                  onClick={async () => {
                    await remove({ id: g._id });
                    toast.success("Ziel gelöscht.");
                  }}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

// ---------- Monatsrückblicke ----------

function ReviewCard({ review }: { review: Doc<"reviews"> }) {
  if (!review.ok) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="size-4" />
        <AlertTitle>
          Rückblick {monthLabel(review.month)}: Antwort nicht strukturiert
        </AlertTitle>
        <AlertDescription>
          <pre className="max-h-48 w-full overflow-auto whitespace-pre-wrap rounded bg-muted p-3 text-xs text-foreground">
            {review.rawOutput || "(leer)"}
          </pre>
        </AlertDescription>
      </Alert>
    );
  }
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{monthLabel(review.month)}</CardTitle>
        <CardDescription>
          Erstellt {formatDate(review._creationTime)} · Modell {review.model}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm leading-relaxed">{review.summary}</p>
        {review.themes.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {review.themes.map((t) => (
              <Badge key={t} variant="secondary" className="font-normal">
                {t}
              </Badge>
            ))}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <ReviewField label="Emotionale Linie" value={review.emotionalCourse} />
          <ReviewField label="Muster" value={review.patterns} />
          <ReviewField label="Entwicklung" value={review.progress} />
          <ReviewField label="Werte in Bewegung" value={review.valuesDevelopment} />
        </div>
        <div className="rounded-lg border bg-accent/30 p-4">
          <p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Impuls für den nächsten Monat
          </p>
          <p className="text-sm leading-relaxed">{review.recommendation}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function ReviewField({ label, value }: { label: string; value: string }) {
  if (!value.trim()) return null;
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="text-sm leading-relaxed text-foreground/90">{value}</p>
    </div>
  );
}

function ReviewsSection({ entries }: { entries: Doc<"entries">[] }) {
  const reviews = useQuery(api.reviews.list);
  const [month, setMonth] = useState("");
  const [running, setRunning] = useState(false);

  const months = useMemo(() => {
    const keys = new Set(entries.map((e) => monthKey(e._creationTime)));
    return [...keys].sort((a, b) => b.localeCompare(a));
  }, [entries]);

  const effectiveMonth = month || months[0] || "";

  const generate = async () => {
    if (!effectiveMonth) return;
    setRunning(true);
    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ month: effectiveMonth }),
      });
      const result = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        toast.error(result.error ?? "Rückblick fehlgeschlagen.");
      } else if (result.ok === false) {
        toast.warning(result.error ?? "Antwort war nicht sauber strukturiert.");
      } else {
        toast.success("Monatsrückblick erstellt.");
      }
    } catch {
      toast.error("Rückblick fehlgeschlagen.");
    } finally {
      setRunning(false);
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <CalendarRange className="size-4" />
          Monatsrückblicke
        </h2>
        <div className="flex items-center gap-2">
          <Select value={effectiveMonth} onValueChange={setMonth}>
            <SelectTrigger size="sm" className="w-[180px]">
              <SelectValue placeholder="Monat wählen" />
            </SelectTrigger>
            <SelectContent>
              {months.map((m) => (
                <SelectItem key={m} value={m}>
                  {monthLabel(m)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            size="sm"
            onClick={generate}
            disabled={running || !effectiveMonth}
          >
            {running ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Erstellt…
              </>
            ) : (
              <>
                <Sparkles className="size-4" />
                Rückblick erstellen
              </>
            )}
          </Button>
        </div>
      </div>

      {running && (
        <p className="text-sm text-muted-foreground">
          Die lokale KI liest deinen Monat – das kann ~20–40 s dauern.
        </p>
      )}

      {reviews === undefined ? (
        <Skeleton className="h-32 w-full rounded-lg" />
      ) : reviews.length === 0 ? (
        !running && (
          <p className="text-sm text-muted-foreground">
            Noch keine Rückblicke. Wähle einen Monat mit Einträgen und lass die
            KI Entwicklung, Muster und Werte zusammenfassen.
          </p>
        )
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => (
            <ReviewCard key={r._id} review={r} />
          ))}
        </div>
      )}
    </section>
  );
}

// ---------- Seite ----------

export default function EntwicklungPage() {
  const entries = useQuery(api.entries.list);
  const analyses = useQuery(api.analyses.listAll);

  return (
    <>
      <PageHeader
        title="Entwicklung"
        description="Muster über Zeit, Ziele und KI-Monatsrückblicke – dein Blick aufs Ganze."
      />

      {entries === undefined || analyses === undefined ? (
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-28 w-full rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="space-y-10">
          <PatternsSection entries={entries} analyses={analyses} />
          <Separator />
          <GoalsSection />
          <Separator />
          <ReviewsSection entries={entries} />
        </div>
      )}
    </>
  );
}
