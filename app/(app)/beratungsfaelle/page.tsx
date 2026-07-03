"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { Plus, Briefcase } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CaseFormSheet } from "@/features/consulting/case-form";
import { CASE_STATUS_LABELS } from "@/lib/types";
import { formatDate } from "@/lib/format";

export default function BeratungsfaellePage() {
  const cases = useQuery(api.cases.list);

  const newButton = (
    <CaseFormSheet
      trigger={
        <Button>
          <Plus className="size-4" />
          Neuer Fall
        </Button>
      }
    />
  );

  return (
    <>
      <PageHeader
        title="Beratungsfälle"
        description="Fälle strukturiert vorbereiten – Ziel, Kontext, Situation, Notizen."
        action={newButton}
      />

      {cases === undefined ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-24 w-full rounded-lg" />
          ))}
        </div>
      ) : cases.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="Noch keine Fälle"
          description="Lege deinen ersten Beratungsfall an, um ihn strukturiert vorzubereiten."
          action={newButton}
        />
      ) : (
        <div className="space-y-3">
          {cases.map((c) => (
            <Link key={c._id} href={`/beratungsfaelle/${c._id}`} className="block">
              <Card className="transition-colors hover:bg-accent/40">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="font-normal">
                      {CASE_STATUS_LABELS[c.status]}
                    </Badge>
                    <span className="ml-auto text-xs text-muted-foreground">
                      {formatDate(c._creationTime)}
                    </span>
                  </div>
                  <h3 className="mt-2.5 font-medium">{c.title}</h3>
                  {c.description && (
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {c.description}
                    </p>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
