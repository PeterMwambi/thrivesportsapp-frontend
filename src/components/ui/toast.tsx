"use client";

import { toast as sonnerToast } from "sonner";
import { CheckCircle2, XCircle, X } from "lucide-react";

import { cn } from "cn";

interface AppToastProps {
  title: string;
  description?: string;
  type: "success" | "error";
}

function AppToast({ title, description, type }: AppToastProps) {
  const isSuccess = type === "success";

  return (
    <div
      className={cn(
        "flex w-full items-start gap-3 rounded-xl border p-4 shadow-lg",
        isSuccess
          ? "border-primary-light bg-primary-light text-light-foreground"
          : "border-destructive-light bg-destructive-light text-light-foreground"
      )}
    >
      <div className="mt-0.5 shrink-0">
        {isSuccess ? (
          <CheckCircle2 className="size-5 text-primary" />
        ) : (
          <XCircle className="size-5 text-destructive" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{title}</p>

        {description && (
          <p className="mt-1 text-sm opacity-80">{description}</p>
        )}
      </div>

      <button
        type="button"
        onClick={() => sonnerToast.dismiss()}
        className="shrink-0 rounded-md p-1 text-current opacity-60 transition-opacity hover:opacity-100"
        aria-label="Dismiss notification"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}

export const ToastNotify = {
  success(title: string, description?: string) {
    return sonnerToast.custom(
      () => <AppToast title={title} description={description} type="success" />,
      { duration: 4000 }
    );
  },

  error(title: string, description?: string) {
    return sonnerToast.custom(
      () => <AppToast title={title} description={description} type="error" />,
      { duration: 5000 }
    );
  }
};
