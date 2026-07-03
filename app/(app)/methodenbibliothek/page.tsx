"use client";

import { useQuery, useMutation } from "convex/react";
import { Wrench, Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import { type Doc } from "@/convex/_generated/dataModel";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { Skeleton } from "@/components/ui/skeleton";
import { MethodFormSheet } from "@/features/methods/method-form";

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="text-sm">{value}</p>
    </div>
  );
}

function MethodCard({ m }: { m: Doc<"methods"> }) {
  const remove = useMutation(api.methods.remove);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{m.name}</CardTitle>
        <CardDescription>{m.description}</CardDescription>
        <CardAction className="flex gap-1">
          <MethodFormSheet
            method={m}
            trigger={
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground"
                aria-label="Methode bearbeiten"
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
                aria-label="Methode löschen"
              >
                <Trash2 className="size-4" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Methode löschen?</DialogTitle>
                <DialogDescription>
                  „{m.name}“ wird endgültig gelöscht.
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
                      await remove({ id: m._id });
                      toast.success("Methode gelöscht.");
                    }}
                  >
                    Löschen
                  </Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <Meta label="Ziel" value={m.goal} />
          <Meta label="Einsatzgebiet" value={m.useCase} />
          <Meta label="Grenzen" value={m.limits} />
        </div>
        {m.steps.length > 0 && (
          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Ablauf
            </p>
            <ol className="list-decimal space-y-1 pl-4 text-sm">
              {m.steps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function MethodenbibliothekPage() {
  const methods = useQuery(api.methods.list);

  const newButton = (
    <MethodFormSheet
      trigger={
        <Button>
          <Plus className="size-4" />
          Neue Methode
        </Button>
      }
    />
  );

  return (
    <>
      <PageHeader
        title="Methodenbibliothek"
        description="Werkzeuge für Beratung, Reflexion und Change – erweiterbar."
        action={newButton}
      />

      {methods === undefined ? (
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-48 w-full rounded-lg" />
          ))}
        </div>
      ) : methods.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="Noch keine Methoden"
          description="Die Methodenbibliothek wird beim ersten Start automatisch befüllt – oder leg selbst eine an."
          action={newButton}
        />
      ) : (
        <div className="space-y-4">
          {methods.map((m) => (
            <MethodCard key={m._id} m={m} />
          ))}
        </div>
      )}
    </>
  );
}
