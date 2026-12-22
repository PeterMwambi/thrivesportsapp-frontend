import type { ReactNode } from "react";
import { cn } from "@/src/lib/utils";

interface ResourceViewPanelProps {
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}

export default function ResourceViewPanel({
  title,
  description,
  actions,
  children,
  className,
  contentClassName
}: ResourceViewPanelProps) {
  return (
    <section
      className={cn(
        "rounded-xl border border-border bg-light p-4 sm:p-5",
        className
      )}
    >
      {(title || description || actions) && (
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1">
            {title && (
              <h2 className="text-base font-semibold text-foreground">
                {title}
              </h2>
            )}

            {description && (
              <p className="text-sm text-muted-foreground">{description}</p>
            )}
          </div>

          {actions && (
            <div className="flex shrink-0 items-center gap-2">{actions}</div>
          )}
        </div>
      )}

      <div className={contentClassName}>{children}</div>
    </section>
  );
}
