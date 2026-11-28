import type { RegistryInputProps } from "@/src/types/form";

import { Input } from "@/src/components/ui/input";

export function FileInput({
  field,
  register,
  disabled,
  error
}: RegistryInputProps) {
  if (field.type !== "file") return null;

  return (
    <Input
      id={String(field.name)}
      type="file"
      accept={field.accept}
      multiple={field.multiple}
      required={field.required}
      disabled={disabled || field.disabled}
      aria-invalid={!!error}
      className={field.className}
      {...register(field.name)}
    />
  );
}
