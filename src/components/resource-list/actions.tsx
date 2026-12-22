"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  MoreHorizontal,
  EllipsisVertical,
  Pencil,
  Trash2,
  ArrowLeft,
  FileDown
} from "lucide-react";

interface ResourceActionsProps {
  label: string;
  backHref?: string;
  onEdit?: () => void;
  onDelete?: () => void;
  onExport?: () => void;
  variant?: "view" | "list";
}

interface MenuPosition {
  top: number;
  right: number;
}

export function ResourceActions({
  label,
  backHref,
  onEdit,
  onDelete,
  onExport,
  variant = "list"
}: ResourceActionsProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [position, setPosition] = useState<MenuPosition | null>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const hasActions = Boolean(onEdit || onDelete || onExport || backHref);

  function updatePosition() {
    const trigger = triggerRef.current;

    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();

    setPosition({
      top: rect.bottom + 8,
      right: window.innerWidth - rect.right
    });
  }

  useEffect(() => {
    if (!menuOpen) return;

    updatePosition();

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node;

      if (
        !triggerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    }

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  if (!hasActions) return null;

  return (
    <div className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        aria-label={`Actions for ${label}`}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((current) => !current)}
        className={
          variant === "view"
            ? "flex size-10 items-center justify-center rounded-lg border border-border bg-light text-foreground transition-colors hover:border-primary/50 hover:bg-muted"
            : "flex size-10 items-center justify-center rounded-lg p-3 text-foreground transition-colors hover:bg-muted hover:text-foreground"
        }
      >
        {variant === "view" ? (
          <MoreHorizontal className="size-5" />
        ) : (
          <MoreHorizontal className="size-10" />
        )}
      </button>

      {menuOpen &&
        position &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{
              position: "fixed",
              top: position.top,
              right: position.right,
              zIndex: 9999
            }}
            className="min-w-37.5 overflow-hidden rounded-xl border border-border bg-popover p-1 shadow-lg"
          >
            {onEdit && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onEdit();
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-muted"
              >
                <Pencil className="size-4" />
                Edit
              </button>
            )}

            {onExport && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onExport();
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-muted"
              >
                <FileDown className="size-4" />
                Download
              </button>
            )}

            {onDelete && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onDelete();
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-destructive transition-colors hover:bg-destructive/10"
              >
                <Trash2 className="size-4" />
                Delete
              </button>
            )}

            {backHref && (
              <>
                {(onEdit || onDelete || onExport) && (
                  <div className="my-1 border-t border-border" />
                )}

                <Link
                  href={backHref}
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-foreground transition-colors hover:bg-muted"
                >
                  <ArrowLeft className="size-4" />
                  Back
                </Link>
              </>
            )}
          </div>,
          document.body
        )}
    </div>
  );
}
