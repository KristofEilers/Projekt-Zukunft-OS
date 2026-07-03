import Link from "next/link";
import { type Doc } from "@/convex/_generated/dataModel";
import { Badge } from "@/components/ui/badge";
import { ENTRY_TYPE_LABELS, ENTRY_STATUS_LABELS } from "@/lib/types";
import { formatDate } from "@/lib/format";

export function EntryCard({
  entry,
  category,
}: {
  entry: Doc<"entries">;
  category?: Doc<"categories"> | null;
}) {
  return (
    <Link
      href={`/journal/${entry._id}`}
      className="block rounded-lg border bg-card p-4 transition-colors hover:bg-accent/40"
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">{ENTRY_TYPE_LABELS[entry.type]}</Badge>
        {category && (
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: category.color }}
            />
            {category.name}
          </span>
        )}
        {entry.status !== "aktiv" && (
          <Badge variant="secondary" className="font-normal">
            {ENTRY_STATUS_LABELS[entry.status]}
          </Badge>
        )}
        <span className="ml-auto text-xs text-muted-foreground">
          {formatDate(entry._creationTime)}
        </span>
      </div>
      <h3 className="mt-2.5 font-medium">{entry.title}</h3>
      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
        {entry.content}
      </p>
      {entry.tags.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1">
          {entry.tags.map((t) => (
            <Badge key={t} variant="secondary" className="font-normal">
              #{t}
            </Badge>
          ))}
        </div>
      )}
    </Link>
  );
}
