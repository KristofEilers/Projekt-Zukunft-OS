"use client";

import { useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { MessagesSquare } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { type Doc } from "@/convex/_generated/dataModel";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { QUESTION_DEPTH_LABELS } from "@/lib/types";

const ALL = "__all__";

// Bevorzugte Reihenfolge der Fragen-Kategorien (eigene Taxonomie).
const CATEGORY_ORDER = [
  "Klarheit",
  "Sicherheit",
  "Entscheidung",
  "Beruflicher Weg",
  "Selbstvertrauen",
  "Lernen",
  "Beratung",
  "Change Management",
  "Kommunikation",
  "Emotionale Blockade",
];

function QuestionCard({ q }: { q: Doc<"questions"> }) {
  return (
    <Card>
      <CardContent className="space-y-3 pt-6">
        <p className="font-medium leading-snug">{q.text}</p>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="secondary" className="font-normal">
            {q.category}
          </Badge>
          <Badge variant="outline" className="font-normal">
            Tiefe: {QUESTION_DEPTH_LABELS[q.depthLevel]}
          </Badge>
          <span>Zweck: {q.purpose}</span>
          <span>· Einsatz: {q.suitableFor}</span>
        </div>
      </CardContent>
    </Card>
  );
}

export default function FragenbibliothekPage() {
  const questions = useQuery(api.questions.list);
  const [filter, setFilter] = useState<string>(ALL);

  const categories = useMemo(() => {
    const present = new Set((questions ?? []).map((q) => q.category));
    const ordered = CATEGORY_ORDER.filter((c) => present.has(c));
    const extra = [...present].filter((c) => !CATEGORY_ORDER.includes(c));
    return [...ordered, ...extra];
  }, [questions]);

  const grouped = useMemo(() => {
    const map = new Map<string, Doc<"questions">[]>();
    for (const q of questions ?? []) {
      const arr = map.get(q.category) ?? [];
      arr.push(q);
      map.set(q.category, arr);
    }
    return map;
  }, [questions]);

  const visibleCategories =
    filter === ALL ? categories : categories.filter((c) => c === filter);

  return (
    <>
      <PageHeader
        title="Fragenbibliothek"
        description="Gute Fragen für Klarheit, Entscheidungen, Beratung und Reflexion."
        action={
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-[200px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Alle Kategorien</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      {questions === undefined ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 w-full rounded-lg" />
          ))}
        </div>
      ) : questions.length === 0 ? (
        <EmptyState
          icon={MessagesSquare}
          title="Noch keine Fragen"
          description="Die Fragenbibliothek wird beim ersten Start automatisch befüllt."
        />
      ) : (
        <div className="space-y-8">
          {visibleCategories.map((cat) => (
            <section key={cat} className="space-y-3">
              <h2 className="text-sm font-semibold text-muted-foreground">
                {cat}
              </h2>
              <div className="space-y-3">
                {(grouped.get(cat) ?? []).map((q) => (
                  <QuestionCard key={q._id} q={q} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
