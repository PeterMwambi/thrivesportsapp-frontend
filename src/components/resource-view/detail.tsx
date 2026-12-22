import type { ReactNode } from "react";
import { cn } from "@/src/lib/utils";

interface ViewDetailProps {
  label: string;
  value?: ReactNode;
  icon?: ReactNode;
  className?: string;
  children?: ReactNode;
}

export default function ViewDetail({
  label,
  value,
  icon,
  className,
  children
}: ViewDetailProps) {
  const content = children ?? value ?? "—";

  return (
    <div className={cn("min-w-0 space-y-1", className)}>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>

      <div className="flex min-w-0 items-start gap-2 text-sm font-medium text-foreground">
        {icon && (
          <span className="mt-0.5 shrink-0 text-muted-foreground">{icon}</span>
        )}

        <div className="min-w-0 wrap-break-word">{content}</div>
      </div>
    </div>
  );
}
