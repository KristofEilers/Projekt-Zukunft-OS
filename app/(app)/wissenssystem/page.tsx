"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import { Network, Wrench, MessagesSquare } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { type Doc } from "@/convex/_generated/dataModel";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { EntryCard } from "@/features/entries/entry-card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const UNCATEGORIZED = "__none__";

export default function WissenssystemPage() {
  const entries = useQuery(api.entries.list);
  const categories = useQuery(api.categories.list);
  const tags = useQuery(api.tags.list);
  const methods = useQuery(api.methods.list);
  const questions = useQuery(api.questions.list);

  const catById = useMemo(
    () => new Map((categories ?? []).map((c) => [c._id, c])),
    [categories],
  );

  const byCategory = useMemo(() => {
    const map = new Map<string, Doc<"entries">[]>();
    for (const e of entries ?? []) {
      const key = e.categoryId ?? UNCATEGORIZED;
      const arr = map.get(key) ?? [];
      arr.push(e);
      map.set(key, arr);
    }
    return map;
  }, [entries]);

  const loading = entries === undefined || categories === undefined;

  const orderedCategories = (categories ?? []).filter((c) =>
    byCategory.has(c._id),
  );
  const uncategorized = byCategory.get(UNCATEGORIZED) ?? [];

  return (
    <>
      <PageHeader
        title="Wissenssystem"
        description="Dein Wissen nach Kategorien geordnet. Verknüpfungen und Backlinks folgen in v0.2."
      />

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-28 w-full rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="space-y-10">
          {/* Einträge nach Kategorie */}
          <section className="space-y-6">
            {orderedCategories.length === 0 && uncategorized.length === 0 ? (
              <EmptyState
                icon={Network}
                title="Noch kein Wissen erfasst"
                description="Lege im Journal Einträge an und ordne sie Kategorien zu – hier laufen sie zusammen."
              />
            ) : (
              <>
                {orderedCategories.map((cat) => {
                  const list = byCategory.get(cat._id) ?? [];
                  return (
                    <div key={cat._id} className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="size-2.5 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        <h2 className="text-sm font-semibold">{cat.name}</h2>
                        <span className="text-xs text-muted-foreground">
                          {list.length}
                        </span>
                      </div>
                      <div className="space-y-3">
                        {list.map((e) => (
                          <EntryCard key={e._id} entry={e} category={cat} />
                        ))}
                      </div>
                    </div>
                  );
                })}

                {uncategorized.length > 0 && (
                  <div className="space-y-3">
                    <h2 className="text-sm font-semibold text-muted-foreground">
                      Ohne Kategorie
                    </h2>
                    <div className="space-y-3">
                      {uncategorized.map((e) => (
                        <EntryCard key={e._id} entry={e} />
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </section>

          {/* Tags */}
          {tags && tags.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-semibold">Tags</h2>
              <div className="flex flex-wrap gap-1.5">
                {tags.map((t) => (
                  <Badge key={t._id} variant="secondary" className="font-normal">
                    #{t.name}
                  </Badge>
                ))}
              </div>
            </section>
          )}

          {/* Weitere Wissensquellen */}
          <section className="grid gap-4 sm:grid-cols-2">
            <Link href="/methodenbibliothek">
              <Card className="h-full transition-colors hover:bg-accent/40">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Wrench className="size-4" />
                    Methoden
                  </CardTitle>
                  <CardDescription>
                    {methods?.length ?? 0} Methoden in der Bibliothek
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
            <Link href="/fragenbibliothek">
              <Card className="h-full transition-colors hover:bg-accent/40">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <MessagesSquare className="size-4" />
                    Fragen
                  </CardTitle>
                  <CardDescription>
                    {questions?.length ?? 0} Fragen in der Bibliothek
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
          </section>
        </div>
      )}
    </>
  );
}
