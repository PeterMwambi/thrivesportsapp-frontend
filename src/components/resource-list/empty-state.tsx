import { SearchX } from "lucide-react";

interface ResourceEmptyStateProps {
  title?: string;
  description?: string;
}

export function ResourceEmptyState({
  title = "No items found",
  description = "There are no records to display."
}: ResourceEmptyStateProps) {
  return (
    <div className="flex min-h-75 flex-col items-center justify-center gap-4 px-4 text-center">
      <SearchX
        className="size-18 text-muted-foreground/60"
        strokeWidth={1.2}
        aria-hidden="true"
      />

      <div className="space-y-1">
        <h2 className="text-xl font-semibold text-foreground">{title}</h2>

        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}
