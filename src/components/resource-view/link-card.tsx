import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/src/lib/utils";

interface ResourceViewLinkCardProps {
  href: string;
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  iconClassName?: string;
  children?: ReactNode;
  className?: string;
}

export default function ResourceViewLinkCard({
  href,
  title,
  subtitle,
  icon,
  iconClassName,
  children,
  className
}: ResourceViewLinkCardProps) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 rounded-xl border border-border bg-light p-4 transition-colors hover:border-primary/60 hover:text-primary",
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

      <div className="min-w-0 flex-1">
        {typeof title === "string" ? (
          <span className="text-sm font-medium">{title}</span>
        ) : (
          title
        )}

        {subtitle !== undefined && (
          <span className="mt-1 block text-sm text-muted-foreground">
            {subtitle}
          </span>
        )}

        {children}
      </div>
    </Link>
  );
}
