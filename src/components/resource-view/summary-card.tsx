import type { ReactNode } from "react";

import { cn } from "@/src/lib/utils";

interface ResourceViewSummaryCardProps {
  label: string;
  value: string | number;
  icon?: ReactNode;
  iconClassName?: string;
  className?: string;
}

export default function ResourceViewSummaryCard({
  label,
  value,
  icon,
  iconClassName,
  className
}: ResourceViewSummaryCardProps) {
  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-3 rounded-xl border border-border bg-light p-4",
        className
      )}
    >
      {icon && (
        <div
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary",
            iconClassName
          )}
        >
          {icon}
        </div>
      )}

      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>

        <p className="mt-1 truncate text-sm font-semibold text-foreground">
          {value}
        </p>
      </div>
    </div>
  );
}
