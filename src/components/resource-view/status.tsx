import { AlertCircle, RefreshCw } from "lucide-react";

import { Button } from "@/src/components/ui/button";

interface ResourceViewStatusProps {
  status: "invalid" | "loading" | "error";
  resource: string;
  onRetry?: () => void;
}

export default function ResourceViewStatus({
  status,
  resource,
  onRetry
}: ResourceViewStatusProps) {
  if (status === "invalid") {
    return (
      <div className="rounded-xl border border-border bg-background px-5 py-8">
        <div className="mx-auto flex max-w-sm flex-col items-center gap-3 text-center">
          <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <AlertCircle className="size-5" />
          </div>

          <div className="space-y-1">
            <p className="text-sm font-semibold text-foreground">
              Invalid {resource}
            </p>

            <p className="text-xs text-muted-foreground">
              The requested {resource} could not be found.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (status === "loading") {
    return (
      <div
        aria-label={`Loading ${resource}`}
        aria-busy="true"
        className="animate-pulse space-y-5"
      >
        <div className="h-6 w-48 rounded-lg bg-muted" />

        <div className="rounded-xl border border-border bg-background p-5">
          <div className="h-4 w-32 rounded bg-muted" />
          <div className="mt-4 h-20 rounded-lg bg-muted/50" />
        </div>

        <div className="rounded-xl border border-border bg-background p-5">
          <div className="h-4 w-40 rounded bg-muted" />
          <div className="mt-4 h-32 rounded-lg bg-muted/50" />
        </div>
      </div>
    );
  }

  return (
    <div className="px-4">
      <div className="rounded-xl border border-border bg-background px-5 py-10">
        <div className="mx-auto flex max-w-sm flex-col items-center gap-4 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertCircle className="size-5" />
          </div>

          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold text-foreground">
              Unable to load {resource}
            </h3>

            <p className="text-xs leading-relaxed text-muted-foreground">
              Something went wrong while retrieving this information. Please try
              again.
            </p>
          </div>

          {onRetry && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onRetry}
              className="mt-1 gap-2 border-border bg-background text-foreground transition-colors hover:bg-muted hover:text-foreground dark:border-border dark:bg-background dark:text-foreground dark:hover:bg-muted dark:hover:text-foreground"
            >
              <RefreshCw className="size-3.5" />
              Try again
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
