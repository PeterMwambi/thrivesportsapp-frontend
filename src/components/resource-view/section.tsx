import type { ReactNode } from "react";

interface ViewSectionProps {
  title: ReactNode;
  className?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}

export default function ViewSection({
  title,
  description,
  className,
  actions,
  children
}: ViewSectionProps) {
  return (
    <section className={`${className ?? ""} space-y-4`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1 space-y-1">
          <h2 className="flex w-full items-center justify-between gap-2 text-base font-semibold text-foreground">
            {title}
          </h2>

          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>

        {actions && (
          <div className="flex shrink-0 items-center gap-2">{actions}</div>
        )}
      </div>

      <div>{children}</div>
    </section>
  );
}
