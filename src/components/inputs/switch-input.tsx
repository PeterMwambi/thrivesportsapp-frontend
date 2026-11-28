import { Controller } from "react-hook-form";

import type { ControlledRegistryInputProps } from "@/src/types/form";

import { cn } from "cn";

export function SwitchInput({
  field,
  control,
  disabled,
  error
}: ControlledRegistryInputProps) {
  return (
    <Controller
      name={field.name}
      control={control}
      render={({ field: controllerField }) => {
        const checked = !!controllerField.value;

        return (
          <button
            id={String(field.name)}
            type="button"
            role="switch"
            aria-checked={checked}
            aria-invalid={!!error}
            disabled={disabled || field.disabled}
            onClick={() => controllerField.onChange(!checked)}
            onBlur={controllerField.onBlur}
            className={cn(
              "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-50",
              checked ? "bg-primary" : "bg-muted",
              field.className
            )}
          >
            <span
              className={cn(
                "pointer-events-none block size-5 rounded-full bg-white shadow-sm transition-transform",
                checked ? "translate-x-5" : "translate-x-0"
              )}
            />
          </button>
        );
      }}
    />
  );
}
