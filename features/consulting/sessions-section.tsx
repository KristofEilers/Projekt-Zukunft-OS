"use client";

import { useQuery, useMutation } from "convex/react";
import { CalendarDays, Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import { type Doc, type Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { SessionFormSheet } from "./session-form";
import { PROCESS_PHASE_LABELS } from "@/lib/types";
import { formatDate } from "@/lib/format";

function SessionBlock({ label, value }: { label: string; value: string }) {
  if (!value?.trim()) return null;
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="whitespace-pre-wrap text-sm leading-relaxed">{value}</p>
    </div>
  );
}

function SessionCard({
  session,
  caseId,
}: {
  session: Doc<"sessions">;
  caseId: Id<"consultingCases">;
}) {
  const remove = useMutation(api.sessions.remove);
  return (
    <Card>
      <CardContent className="space-y-4 pt-6">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">
            {formatDate(session.date)} – {session.title}
          </span>
          {session.phase && (
            <Badge variant="outline" className="font-normal">
              {PROCESS_PHASE_LABELS[session.phase]}
            </Badge>
          )}
          <div className="ml-auto flex gap-1">
            <SessionFormSheet
              caseId={caseId}
              session={session}
              trigger={
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground"
                  aria-label="Sitzung bearbeiten"
                >
                  <Pencil className="size-4" />
                </Button>
              }
            />
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground"
                  aria-label="Sitzung löschen"
                >
                  <Trash2 className="size-4" />
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Sitzung löschen?</DialogTitle>
                  <DialogDescription>
                    Die Sitzung vom {formatDate(session.date)} wird endgültig
                    gelöscht.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="ghost">Abbrechen</Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button
                      variant="destructive"
                      onClick={async () => {
                        await remove({ id: session._id });
                        toast.success("Sitzung gelöscht.");
                      }}
                    >
                      Löschen
                    </Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <SessionBlock label="Ziel" value={session.goal} />
        <SessionBlock label="Protokoll" value={session.protocol} />
        <SessionBlock label="Erkenntnisse" value={session.insights} />
        <SessionBlock label="Nächste Schritte" value={session.nextSteps} />
      </CardContent>
    </Card>
  );
}

// Sitzungsstruktur & Gesprächsprotokolle (v0.3)
export function SessionsSection({
  caseId,
}: {
  caseId: Id<"consultingCases">;
}) {
  const sessions = useQuery(api.sessions.listForCase, { caseId });

  return (
    <div className="mt-10">
      <Separator className="mb-6" />
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <CalendarDays className="size-4" />
          Sitzungen
        </h2>
        <SessionFormSheet
          caseId={caseId}
          trigger={
            <Button variant="outline" size="sm">
              <Plus className="size-4" />
              Neue Sitzung
            </Button>
          }
        />
      </div>

      {sessions === undefined ? null : sessions.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Noch keine Sitzungen. Halte Gespräche mit Protokoll, Erkenntnissen und
          nächsten Schritten fest.
        </p>
      ) : (
        <div className="space-y-4">
          {sessions.map((s) => (
            <SessionCard key={s._id} session={s} caseId={caseId} />
          ))}
        </div>
      )}
    </div>
  );
}
