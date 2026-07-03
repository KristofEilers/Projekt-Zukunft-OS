"use client";

import { useQuery, useMutation } from "convex/react";
import { Route, CheckCircle2, Circle, PenLine, Lightbulb } from "lucide-react";
import { useMemo } from "react";
import { api } from "@/convex/_generated/api";
import { type Doc } from "@/convex/_generated/dataModel";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

function LessonCard({ lesson }: { lesson: Doc<"lessons"> }) {
  const toggle = useMutation(api.lessons.toggleDone);

  return (
    <Card className={cn(lesson.done && "opacity-70")}>
      <CardContent className="pt-6">
        {/* ponytail: natives <details> statt Accordion-Dependency */}
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden">
            <button
              type="button"
              aria-label={
                lesson.done
                  ? "Als unerledigt markieren"
                  : "Als erledigt markieren"
              }
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggle({ id: lesson._id });
              }}
              className="shrink-0 text-muted-foreground transition-colors hover:text-foreground"
            >
              {lesson.done ? (
                <CheckCircle2 className="size-5 text-green-600 dark:text-green-500" />
              ) : (
                <Circle className="size-5" />
              )}
            </button>
            <span
              className={cn(
                "flex-1 font-medium",
                lesson.done && "line-through decoration-muted-foreground/50",
              )}
            >
              Lektion {lesson.order}: {lesson.title}
            </span>
            <Badge variant="outline" className="shrink-0 font-normal">
              Phase {lesson.phase}
            </Badge>
            <span className="shrink-0 text-xs text-muted-foreground transition-transform group-open:rotate-180">
              ▾
            </span>
          </summary>

          <div className="mt-5 space-y-5 pl-8">
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
              {lesson.content}
            </p>

            <div className="rounded-lg border bg-accent/30 p-4">
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                <PenLine className="size-3.5" />
                Übung
              </p>
              <p className="text-sm leading-relaxed">{lesson.exercise}</p>
            </div>

            <div className="rounded-lg border border-dashed p-4">
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                <Lightbulb className="size-3.5" />
                Reflexionsaufgabe
              </p>
              <p className="text-sm leading-relaxed">{lesson.reflection}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                Tipp: Halte deine Antwort als Selbstreflexion im Journal fest.
              </p>
            </div>

            <Button
              variant={lesson.done ? "outline" : "default"}
              size="sm"
              onClick={() => toggle({ id: lesson._id })}
            >
              {lesson.done ? "Als unerledigt markieren" : "Lektion abschließen"}
            </Button>
          </div>
        </details>
      </CardContent>
    </Card>
  );
}

export default function LernpfadPage() {
  const lessons = useQuery(api.lessons.list);

  const progress = useMemo(() => {
    if (!lessons || lessons.length === 0) return { done: 0, total: 0, pct: 0 };
    const done = lessons.filter((l) => l.done).length;
    return {
      done,
      total: lessons.length,
      pct: Math.round((done / lessons.length) * 100),
    };
  }, [lessons]);

  return (
    <>
      <PageHeader
        title="Lernpfad"
        description="Phase 1: Grundlagen der Beratung – Lektionen mit Übungen und Reflexionsaufgaben."
      />

      {lessons === undefined ? (
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-20 w-full rounded-lg" />
          ))}
        </div>
      ) : lessons.length === 0 ? (
        <EmptyState
          icon={Route}
          title="Noch keine Lektionen"
          description="Der Lernpfad wird beim ersten Start automatisch befüllt."
        />
      ) : (
        <>
          <div className="mb-8">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Lernfortschritt</span>
              <span className="font-medium">
                {progress.done} von {progress.total} Lektionen
              </span>
            </div>
            {/* ponytail: schlichte Div-Progressbar statt Zusatzkomponente */}
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${progress.pct}%` }}
              />
            </div>
          </div>

          <div className="space-y-4">
            {lessons.map((l) => (
              <LessonCard key={l._id} lesson={l} />
            ))}
          </div>
        </>
      )}
    </>
  );
}
