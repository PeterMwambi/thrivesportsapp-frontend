import { cn } from "@/src/lib/utils";

interface ResourceGroupHeadingProps {
  title: string;
  variant?: "centered" | "dashed" | "plain";
  className?: string;
}

export function ResourceGroupHeading({
  title,
  variant = "plain",
  className
}: ResourceGroupHeadingProps) {
  if (variant === "centered") {
    return (
      <div className={cn("flex items-center justify-center gap-3", className)}>
        <h2 className="shrink-0 text-sm font-semibold text-muted-foreground">
          {title}
        </h2>
      </div>
    );
  }

  if (variant === "dashed") {
    return (
      <div className={cn("flex items-center gap-3", className)}>
        <h2 className="shrink-0 text-sm font-semibold text-muted-foreground">
          {title}
        </h2>

        <div className="flex-1 border-t border-dashed border-border" />
      </div>
    );
  }

  return (
    <h2
      className={cn("text-sm font-semibold text-muted-foreground", className)}
    >
      {title}
    </h2>
  );
}
