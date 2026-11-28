import type { RegistryInputProps } from "@/src/types/form";

import { Input } from "@/src/components/ui/input";

export const inputClassName = `
  w-full h-auto min-h-12
  rounded-full
  border border-input
  bg-background
  px-4 py-2
  shadow-none
  transition-[border-color,box-shadow]
  hover:border-primary/50
  focus-visible:border-primary
  focus-visible:ring-3
  focus-visible:ring-primary/10
  focus-visible:ring-offset-0
`;

export function TextInput({
  field,
  register,
  disabled,
  error
}: RegistryInputProps) {
  return (
    <Input
      id={String(field.name)}
      type="text"
      placeholder={field.placeholder}
      required={field.required}
      disabled={disabled || field.disabled}
      aria-invalid={!!error}
      className={inputClassName}
      {...register(field.name)}
    />
  );
}

export function EmailInput({
  field,
  register,
  disabled,
  error
}: RegistryInputProps) {
  return (
    <Input
      id={String(field.name)}
      type="email"
      placeholder={field.placeholder}
      autoComplete={field.autoComplete}
      required={field.required}
      disabled={disabled || field.disabled}
      aria-invalid={!!error}
      className={inputClassName}
      {...register(field.name)}
    />
  );
}

export function NumberInput({
  field,
  register,
  disabled,
  error
}: RegistryInputProps) {
  return (
    <Input
      id={String(field.name)}
      type="number"
      placeholder={field.placeholder}
      min={field.min}
      max={field.max}
      step={field.step}
      required={field.required}
      disabled={disabled || field.disabled}
      aria-invalid={!!error}
      className={inputClassName}
      {...register(field.name, {
        valueAsNumber: true
      })}
    />
  );
}

export function DateInput({
  field,
  register,
  disabled,
  error
}: RegistryInputProps) {
  return (
    <Input
      id={String(field.name)}
      type="date"
      required={field.required}
      disabled={disabled || field.disabled}
      aria-invalid={!!error}
      className={inputClassName}
      {...register(field.name)}
    />
  );
}

export function TimeInput({
  field,
  register,
  disabled,
  error
}: RegistryInputProps) {
  return (
    <Input
      id={String(field.name)}
      type="time"
      required={field.required}
      disabled={disabled || field.disabled}
      aria-invalid={!!error}
      className={inputClassName}
      {...register(field.name)}
    />
  );
}

export function DateTimeInput({
  field,
  register,
  disabled,
  error
}: RegistryInputProps) {
  return (
    <Input
      id={String(field.name)}
      type="datetime-local"
      required={field.required}
      disabled={disabled || field.disabled}
      aria-invalid={!!error}
      className={inputClassName}
      {...register(field.name)}
    />
  );
}

export function TelephoneInput({
  field,
  register,
  disabled,
  error
}: RegistryInputProps) {
  return (
    <Input
      id={String(field.name)}
      type="tel"
      placeholder={field.placeholder}
      autoComplete={field.autoComplete ?? "tel"}
      required={field.required}
      disabled={disabled || field.disabled}
      aria-invalid={!!error}
      className={inputClassName}
      {...register(field.name)}
    />
  );
}

export function HiddenInput({ field, register }: RegistryInputProps) {
  return (
    <Input id={String(field.name)} type="hidden" {...register(field.name)} />
  );
}
