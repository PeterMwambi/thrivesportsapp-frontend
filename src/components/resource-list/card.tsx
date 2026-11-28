import Link from "next/link";
import type { ReactNode } from "react";

import { ResourceActions } from "./actions";

interface ResourceCardProps<T> {
  item: T;
  title: string;
  href: string;
  children?: ReactNode;
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
}

export function ResourceCard<T>({
  item,
  title,
  href,
  children,
  onEdit,
  onDelete
}: ResourceCardProps<T>) {
  return (
    <article className="relative rounded-[20px] border border-border/60 bg-light p-4 shadow-xs transition-colors hover:border-primary/30">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <Link
            href={href}
            className="inline-block max-w-full truncate text-base font-bold text-foreground transition-colors hover:text-primary"
          >
            {title}
          </Link>

          {children && (
            <div className="mt-2 text-sm text-muted-foreground">{children}</div>
          )}
        </div>

        <ResourceActions
          item={item}
          label={title}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </div>
    </article>
  );
}
