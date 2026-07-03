"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import {
  Plus,
  Sparkles,
  Briefcase,
  UserRound,
  ArrowRight,
  Lightbulb,
} from "lucide-react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EntryFormSheet } from "@/features/entries/entry-form";
import { CaseFormSheet } from "@/features/consulting/case-form";
import { ENTRY_TYPE_LABELS } from "@/lib/types";
import { formatDate } from "@/lib/format";

export default function DashboardPage() {
  const profile = useQuery(api.profile.get);
  const recentEntries = useQuery(api.entries.recent, { limit: 5 });
  const recentAnalyses = useQuery(api.analyses.recent, { limit: 4 });
  const questions = useQuery(api.questions.list);

  const [greeting, setGreeting] = useState("Willkommen zurück");
  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 11 ? "Guten Morgen" : h < 18 ? "Guten Tag" : "Guten Abend");
  }, []);

  // Deterministische Frage des Tages (rotiert täglich).
  const dailyQuestion = useMemo(() => {
    if (!questions || questions.length === 0) return undefined;
    const dayKey = Math.floor(Date.now() / 86_400_000);
    return questions[dayKey % questions.length];
  }, [questions]);

  return (
    <>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">{greeting}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Dein persönliches Lern-, Reflexions- und Wissenssystem.
        </p>
      </div>

      <div className="mb-8 flex flex-wrap gap-2">
        <EntryFormSheet
          trigger={
            <Button>
              <Plus className="size-4" />
              Neuer Eintrag
            </Button>
          }
        />
        <CaseFormSheet
          trigger={
            <Button variant="outline">
              <Briefcase className="size-4" />
              Beratungsfall anlegen
            </Button>
          }
        />
        <Button variant="outline" asChild>
          <Link href="/journal">
            <Sparkles className="size-4" />
            Analyse starten
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/profil">
            <UserRound className="size-4" />
            Profil bearbeiten
          </Link>
        </Button>
      </div>

      <div className="mb-10 grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Aktueller Fokus
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed">
              {profile?.currentFocus?.trim() ||
                "Noch kein Fokus gesetzt – ergänze ihn im Profil."}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-accent/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Lightbulb className="size-4" />
              Heutige Reflexionsfrage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm font-medium leading-snug">
              {dailyQuestion ? dailyQuestion.text : "…"}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold">Letzte Einträge</h2>
            <Link
              href="/journal"
              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              Alle <ArrowRight className="size-3" />
            </Link>
          </div>
          {recentEntries === undefined ? (
            <div className="space-y-2">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-16 w-full rounded-md" />
              ))}
            </div>
          ) : recentEntries.length === 0 ? (
            <p className="text-sm text-muted-foreground">Noch keine Einträge.</p>
          ) : (
            <div className="space-y-2">
              {recentEntries.map((e) => (
                <Link
                  key={e._id}
                  href={`/journal/${e._id}`}
                  className="block rounded-md border p-3 transition-colors hover:bg-accent/40"
                >
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="font-normal">
                      {ENTRY_TYPE_LABELS[e.type]}
                    </Badge>
                    <span className="ml-auto text-xs text-muted-foreground">
                      {formatDate(e._creationTime)}
                    </span>
                  </div>
                  <p className="mt-1.5 truncate text-sm font-medium">{e.title}</p>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold">Letzte Analysen</h2>
          {recentAnalyses === undefined ? (
            <div className="space-y-2">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-16 w-full rounded-md" />
              ))}
            </div>
          ) : recentAnalyses.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Noch keine Analysen. Öffne einen Eintrag und starte eine.
            </p>
          ) : (
            <div className="space-y-2">
              {recentAnalyses.map((a) => (
                <Link
                  key={a._id}
                  href={a.entry ? `/journal/${a.entry._id}` : "/journal"}
                  className="block rounded-md border p-3 transition-colors hover:bg-accent/40"
                >
                  <p className="truncate text-sm font-medium">
                    {a.entry?.title ?? "Eintrag"}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                    {a.ok ? a.summary : "Rohausgabe (nicht strukturiert)"}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
