import type { RegistryInputProps } from "@/src/types/form";

import { cn } from "cn";
import { inputClassName } from "./text-input";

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
      className={cn(inputClassName, "rounded-xl outline-none", field.className)}
      {...register(field.name)}
    />
  );
}
