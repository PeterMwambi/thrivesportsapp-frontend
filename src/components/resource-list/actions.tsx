"use client";

import { useState } from "react";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";

interface ResourceActionsProps<T> {
  item: T;
  label: string;
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
}

export function ResourceActions<T>({
  item,
  label,
  onEdit,
  onDelete
}: ResourceActionsProps<T>) {
  const [menuOpen, setMenuOpen] = useState(false);

  if (!onEdit && !onDelete) return null;

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        aria-label={`Actions for ${label}`}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((current) => !current)}
        className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <MoreHorizontal className="size-5" />
      </button>

      {menuOpen && (
        <div
          role="menu"
          className="absolute right-0 top-10 z-30 min-w-37.5 overflow-hidden rounded-xl border border-border bg-popover p-1 shadow-lg"
        >
          {onEdit && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onEdit(item);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-muted"
            >
              <Pencil className="size-4" />
              Edit
            </button>
          )}

          {onDelete && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onDelete(item);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-destructive transition-colors hover:bg-destructive/10"
            >
              <Trash2 className="size-4" />
              Delete
            </button>
          )}
        </div>
      )}
    </div>
  );
}
