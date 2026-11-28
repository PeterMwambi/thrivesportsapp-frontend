import type { RegistryInputProps } from "@/src/types/form";

import { CalendarDays, Clock3, Hash, KeyRound, Mail, Type } from "lucide-react";

import type { LucideIcon } from "lucide-react";

import { Input } from "@/src/components/ui/input";
import { PasswordInput } from "@/src/components/ui/password-input";

interface IconInputProps extends RegistryInputProps {
  icon: LucideIcon;
  inputType: "text" | "email" | "password" | "number" | "date" | "time";
}

function IconInput({
  field,
  register,
  disabled,
  error,
  icon: DefaultIcon,
  inputType
}: IconInputProps) {
  const Icon = "icon" in field && field.icon ? field.icon : DefaultIcon;

  const registration = register(
    field.name,
    inputType === "number" ? { valueAsNumber: true } : undefined
  );

  const inputClassName =
    "h-full w-full rounded-none border-0 bg-transparent pl-2 shadow-none outline-none focus-visible:ring-0 focus-visible:ring-offset-0";

  return (
    <div
      className="
        grid h-12 min-w-0
        grid-cols-[60px_minmax(0,1fr)]
        overflow-hidden
        rounded-full
        border border-input
        bg-background
        transition-[border-color,box-shadow]
        hover:border-primary/50
        focus-within:border-primary
        focus-within:ring-3
        focus-within:ring-primary/10
      "
    >
      <div className="flex items-center justify-center bg-muted">
        <Icon className="size-4 text-muted-foreground" />
      </div>

      {inputType === "password" ? (
        <PasswordInput
          id={String(field.name)}
          placeholder={field.placeholder}
          autoComplete={field.autoComplete}
          required={field.required}
          disabled={disabled || field.disabled}
          aria-invalid={!!error}
          className={inputClassName}
          {...registration}
        />
      ) : (
        <Input
          id={String(field.name)}
          type={inputType}
          placeholder={field.placeholder}
          autoComplete={field.autoComplete}
          min={field.min}
          max={field.max}
          step={field.step}
          required={field.required}
          disabled={disabled || field.disabled}
          aria-invalid={!!error}
          className={inputClassName}
          {...registration}
        />
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* ICON INPUT VARIANTS                                                        */
/* -------------------------------------------------------------------------- */

export function IconTextInput(props: RegistryInputProps) {
  return <IconInput {...props} icon={Type} inputType="text" />;
}

export function IconEmailInput(props: RegistryInputProps) {
  return <IconInput {...props} icon={Mail} inputType="email" />;
}

export function IconPasswordInput(props: RegistryInputProps) {
  return <IconInput {...props} icon={KeyRound} inputType="password" />;
}

export function IconNumberInput(props: RegistryInputProps) {
  return <IconInput {...props} icon={Hash} inputType="number" />;
}

export function IconDateInput(props: RegistryInputProps) {
  return <IconInput {...props} icon={CalendarDays} inputType="date" />;
}

export function IconTimeInput(props: RegistryInputProps) {
  return <IconInput {...props} icon={Clock3} inputType="time" />;
}
