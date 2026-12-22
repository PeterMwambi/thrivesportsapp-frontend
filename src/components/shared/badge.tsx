import type { ReactNode } from "react";
import { cn } from "@/src/lib/utils";

type BadgeVariant =
  | "default"
  | "primary"
  | "secondary"
  | "success"
  | "warning"
  | "destructive"
  | "info"
  | "outline";

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const variants: Record<BadgeVariant, string> = {
  default: "bg-muted text-muted-foreground",
  primary: "bg-primary/10 text-primary",
  secondary: "bg-secondary/10 text-secondary",
  success: "bg-green-100 text-green-700",
  warning: "bg-amber-100 text-amber-700",
  destructive: "bg-destructive/10 text-destructive",
  info: "bg-blue-100 text-blue-700",
  outline: "border border-border bg-transparent text-foreground"
};

export function Badge({
  children,
  variant = "default",
  className
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-semibold leading-5 tabular-nums",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
