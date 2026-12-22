import type { ReactNode } from "react";

interface ViewHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

export default function ViewHeader({
  title,
  subtitle,
  actions
}: ViewHeaderProps) {
  return (
    <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {title}
        </h1>

        {subtitle && (
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        )}
      </div>

      {actions && (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      )}
    </div>
  );
}
