import type { RegistryInputProps } from "@/src/types/form";

import { cn } from "cn";

export function TextareaInput({
  field,
  register,
  disabled,
  error
}: RegistryInputProps) {
  if (field.type !== "textarea") return null;

  return (
    <textarea
      id={String(field.name)}
      placeholder={field.placeholder}
      rows={field.rows ?? 4}
      maxLength={field.maxLength}
      required={field.required}
      disabled={disabled || field.disabled}
      aria-invalid={!!error}
      className={cn(
        "flex min-h-24 w-full min-w-0 rounded-lg border border-input bg-white px-3 py-2 text-sm text-foreground shadow-none transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/10 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-70 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/10",
        field.className
      )}
      {...register(field.name)}
    />
  );
}
