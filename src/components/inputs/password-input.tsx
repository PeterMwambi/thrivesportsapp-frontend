import type { RegistryInputProps } from "@/src/types/form";

import { PasswordInput as PasswordInputPrimitive } from "@/src/components/ui/password-input";

export function PasswordInput({
  field,
  register,
  disabled,
  error
}: RegistryInputProps) {
  return (
    <PasswordInputPrimitive
      id={String(field.name)}
      placeholder={field.placeholder}
      autoComplete={field.autoComplete}
      required={field.required}
      disabled={disabled || field.disabled}
      aria-invalid={!!error}
      className={field.className}
      {...register(field.name)}
    />
  );
}
