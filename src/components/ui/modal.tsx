"use client";

import type { ReactNode } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from "./dialog";

import { cn } from "cn";

type ModalSize = "small" | "medium" | "large";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: string;
  description?: string;
  size?: ModalSize;
  className?: string;
}

const sizes: Record<ModalSize, string> = {
  small: "max-w-md",
  medium: "max-w-xl",
  large: "max-w-4xl"
};

export function Modal({
  isOpen,
  onClose,
  children,
  title,
  description,
  size = "large",
  className
}: ModalProps) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        className={cn(
          "h-auto max-h-[90dvh] w-[calc(100%-1.5rem)] overflow-y-auto",
          "sm:w-full",
          sizes[size],
          className
        )}
      >
        {(title || description) && (
          <DialogHeader>
            {title && (
              <DialogTitle className="text-foreground text-xl">
                {title}
              </DialogTitle>
            )}

            {description && (
              <DialogDescription>{description}</DialogDescription>
            )}
          </DialogHeader>
        )}

        {children}
      </DialogContent>
    </Dialog>
  );
}

export default Modal;
