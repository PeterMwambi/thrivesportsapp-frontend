import type { FieldValues } from "react-hook-form";
import type { Control } from "react-hook-form";
import type { ReactNode } from "react";
import { Label } from "@/src/components/ui/label";

import { Registry } from "@/src/components/inputs/registry";

import type {
  ControlledFieldType,
  ControlledInputComponent,
  FormField,
  FormFieldsProps,
  RegisteredFieldType
} from "@/src/types/form";
import { cn } from "@/src/lib/utils";

/* -------------------------------------------------------------------------- */
/* NESTED FIELD ERROR LOOKUP                                                  */
/* -------------------------------------------------------------------------- */

function getControlledInput(
  type: ControlledFieldType
): ControlledInputComponent | undefined {
  return Registry.controlled[type] as ControlledInputComponent | undefined;
}

function getFieldError<T extends FieldValues>(
  errors: FormFieldsProps<T>["errors"],
  path: string
): string | undefined {
  const error = path
    .replace(/\[(\d+)\]/g, ".$1")
    .split(".")
    .reduce<unknown>((current, key) => {
      if (current && typeof current === "object" && key in current) {
        return (current as Record<string, unknown>)[key];
      }

      return undefined;
    }, errors);

  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return undefined;
}

/* -------------------------------------------------------------------------- */
/* FIELD TYPE HELPERS                                                         */
/* -------------------------------------------------------------------------- */

function isControlledField(type: string): type is ControlledFieldType {
  return (
    type === "select" ||
    type === "checkbox" ||
    type === "switch" ||
    type === "multi-select" ||
    type === "equipment" ||
    type === "activities"
  );
}

function isIconField(type: string): boolean {
  return type.startsWith("icon-");
}

/* -------------------------------------------------------------------------- */
/* FORM FIELDS                                                                */
/* -------------------------------------------------------------------------- */

export function FormFields<
  T extends FieldValues,
  TContext = unknown,
  TOutput extends FieldValues = T
>({
  fields,
  register,
  control,
  setValue,
  watch,
  errors,
  disabled = false,
  containerClassName = "grid gap-5"
}: FormFieldsProps<T, TContext, TOutput>) {
  return (
    <div className={containerClassName}>
      {fields.map((field) => {
        const error = getFieldError(errors, String(field.name));

        const iconField = isIconField(field.type);

        const labelPosition =
          field.labelPosition ?? (iconField ? "hidden" : "top");

        const commonField = field as FormField<any>;

        let input: ReactNode;

        if (isControlledField(field.type)) {
          const InputComponent = getControlledInput(field.type);
          if (!InputComponent) {
            throw new Error(
              `No controlled input registered for "${field.type}".`
            );
          }
          input = (
            <InputComponent
              field={commonField}
              control={control as unknown as Control<any>}
              error={error}
              disabled={disabled}
            />
          );
        } else {
          const InputComponent =
            Registry.registered[field.type as RegisteredFieldType];

          if (!InputComponent) {
            throw new Error(`No registered input found for "${field.type}".`);
          }

          input = (
            <InputComponent
              field={commonField}
              register={register}
              setValue={setValue}
              watch={watch}
              error={error}
              disabled={disabled}
            />
          );
        }

        return (
          <div
            key={String(field.name)}
            className={cn(
              "w-full min-w-0",
              field.wrapperClassName,
              field.gridClassName
            )}
          >
            {field.type !== "hidden" && field.showLabel !== false && (
              <Label
                htmlFor={String(field.name)}
                className={
                  labelPosition === "hidden" ? "sr-only" : "mb-2 block"
                }
              >
                {field.label}

                {field.required && (
                  <span className="ml-1 text-destructive">*</span>
                )}
              </Label>
            )}

            {input}

            {field.description && (
              <p className="mt-1.5 text-sm text-muted-foreground">
                {field.description}
              </p>
            )}

            {error && (
              <p className="mt-1.5 text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
