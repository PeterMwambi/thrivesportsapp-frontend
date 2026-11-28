import { Controller } from "react-hook-form";

import type { ControlledRegistryInputProps } from "@/src/types/form";

export function CheckboxInput({
  field,
  control,
  disabled,
  error
}: ControlledRegistryInputProps) {
  return (
    <Controller
      name={field.name}
      control={control}
      render={({ field: controllerField }) => (
        <input
          id={String(field.name)}
          type="checkbox"
          checked={!!controllerField.value}
          onChange={(event) => controllerField.onChange(event.target.checked)}
          onBlur={controllerField.onBlur}
          ref={controllerField.ref}
          disabled={disabled || field.disabled}
          aria-invalid={!!error}
          className={`
            size-4 rounded border border-input
            accent-primary
            focus-visible:outline-none
            focus-visible:ring-3
            focus-visible:ring-primary/10
            disabled:cursor-not-allowed
            disabled:opacity-50
            ${field.className ?? ""}
          `}
        />
      )}
    />
  );
}
