import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { ResourceActions } from "./actions";

interface ResourceCardProps<T> {
  item: T;
  title: string;
  href?: string;
  icon?: ReactNode;
  image?: string | null;
  imageAlt?: string;
  AllowAvatarOrImage?: boolean;
  children?: ReactNode;
  variant?: "default" | "plain";
  padding?: "default" | "none";
  showActions?: boolean;
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
}

export function ResourceCard<T>({
  item,
  title,
  href,
  icon,
  image,
  imageAlt,
  AllowAvatarOrImage = false,
  children,
  variant = "default",
  padding = "default",
  showActions = true,
  onEdit,
  onDelete
}: ResourceCardProps<T>) {
  const hasActions = showActions && Boolean(onEdit || onDelete);
  const isLink = Boolean(href);
  const showAvatarOrImage = AllowAvatarOrImage;

  const initial = title.trim().charAt(0).toUpperCase() || "?";

  return (
    <article
      className={`relative rounded-[20px] transition-colors ${
        padding === "default" ? "p-4" : ""
      } ${
        variant === "plain"
          ? ""
          : "border border-border/60 bg-light hover:border-primary/60"
      }`}
    >
      {href && (
        <Link
          href={href}
          aria-label={`View ${title}`}
          className="absolute inset-0 z-0 rounded-[20px]"
        />
      )}

      <div
        className={`relative z-10 flex items-start gap-4 ${
          isLink ? "pointer-events-none" : ""
        }`}
      >
        {showAvatarOrImage && (
          <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border/60 bg-muted text-lg font-semibold text-muted-foreground">
            {image ? (
              <Image
                src={image}
                alt={imageAlt ?? title}
                fill
                sizes="64px"
                className="object-cover"
              />
            ) : (
              initial
            )}
          </div>
        )}

        <div className="flex min-w-0 flex-1 items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 items-center gap-2">
              {icon && (
                <span className="shrink-0 text-muted-foreground">{icon}</span>
              )}

              <span className="inline-block max-w-full truncate text-base font-medium text-foreground">
                {title}
              </span>
            </div>

            {children && (
              <div className="mt-4 w-full text-sm text-muted-foreground">
                {children}
              </div>
            )}
          </div>

          {hasActions && (
            <div className={isLink ? "pointer-events-auto" : ""}>
              <ResourceActions
                label={title}
                onEdit={onEdit ? () => onEdit(item) : undefined}
                onDelete={onDelete ? () => onDelete(item) : undefined}
              />
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
