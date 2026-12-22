import type { ComponentType } from "react";
import type { LucideIcon } from "lucide-react";

import type {
  Control,
  DefaultValues,
  FieldErrors,
  FieldPath,
  FieldValues,
  UseFormSetValue,
  UseFormWatch,
  SubmitErrorHandler,
  UseFormProps,
  UseFormRegister,
  UseFormReturn
} from "react-hook-form";

import type { ReactNode } from "react";

import type { ZodType } from "zod";

/* -------------------------------------------------------------------------- */
/* FORM SCHEMA TYPES                                                          */
/* -------------------------------------------------------------------------- */

export type FormSchema = ZodType<FieldValues, FieldValues>;

export type FormInput<TSchema extends FormSchema> =
  import("zod").input<TSchema>;

export type FormOutput<TSchema extends FormSchema> =
  import("zod").output<TSchema>;

/* -------------------------------------------------------------------------- */
/* FIELD TYPES                                                                */
/* -------------------------------------------------------------------------- */

export type TextInputType =
  | "text"
  | "email"
  | "password"
  | "number"
  | "date"
  | "time"
  | "datetime-local"
  | "hidden"
  | "tel";

export type IconInputType =
  | "icon-text"
  | "icon-email"
  | "icon-password"
  | "icon-number"
  | "icon-date"
  | "icon-time";

export type RegisteredFieldType =
  | TextInputType
  | IconInputType
  | "textarea"
  | "file";

export type ControlledFieldType =
  | "select"
  | "multi-select"
  | "checkbox"
  | "switch"
  | "equipment"
  | "activities";

export type FieldType = RegisteredFieldType | ControlledFieldType;

/* -------------------------------------------------------------------------- */
/* FIELD OPTIONS                                                              */
/* -------------------------------------------------------------------------- */

export interface FieldOption {
  label: string;
  value: string | number;
  disabled?: boolean;
  description?: string;
}

export type LoadSelectOptions = (
  search: string,
  dependencyId?: number
) => Promise<FieldOption[]>;

export type LoadDependentSelectOptions = (
  search: string,
  dependencyId: number
) => Promise<FieldOption[]>;

/* -------------------------------------------------------------------------- */
/* BASE FIELD CONFIGURATION                                                   */
/* -------------------------------------------------------------------------- */

export interface BaseField<T extends FieldValues> {
  name: FieldPath<T>;
  type: FieldType;
  label?: string;
  description?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  wrapperClassName?: string;
  gridClassName?: string;
  labelPosition?: "top" | "hidden";
  showLabel?: boolean;
  autoComplete?: string;
  min?: number;
  max?: number;
  step?: number;
}

/* -------------------------------------------------------------------------- */
/* REGISTERED INPUT CONFIGURATIONS                                            */
/* -------------------------------------------------------------------------- */

export type TextField<T extends FieldValues> = BaseField<T> & {
  type: TextInputType;
};

export type IconField<T extends FieldValues> = BaseField<T> & {
  type: IconInputType;
  icon?: LucideIcon;
};

export type TextareaField<T extends FieldValues> = BaseField<T> & {
  type: "textarea";
  rows?: number;
  maxLength?: number;
};

export type FileField<T extends FieldValues> = BaseField<T> & {
  type: "file";
  accept?: string;
  multiple?: boolean;
  currentImageUrl?: string | null;
};

/* -------------------------------------------------------------------------- */
/* CONTROLLED INPUT CONFIGURATIONS                                            */
/* -------------------------------------------------------------------------- */

export type EquipmentField<T extends FieldValues> = BaseField<T> & {
  type: "equipment";
};

export type ActivitiesField<T extends FieldValues> = BaseField<T> & {
  type: "activities";
};

export type SelectField<T extends FieldValues> = BaseField<T> & {
  type: "select";

  options?: FieldOption[];
  searchable?: boolean;

  loadOptions?: LoadSelectOptions;
  dependencyId?: number | null;

  debounceMs?: number;
  loadOnOpen?: boolean;

  loadingMessage?: string;
  emptyMessage?: string;
};

export type MultiSelectField<T extends FieldValues> = BaseField<T> & {
  type: "multi-select";

  options?: FieldOption[];
  searchable?: boolean;

  loadOptions?: LoadSelectOptions;
  debounceMs?: number;
  loadOnOpen?: boolean;

  loadingMessage?: string;
  emptyMessage?: string;
};

export type CheckboxField<T extends FieldValues> = BaseField<T> & {
  type: "checkbox";
};

export type SwitchField<T extends FieldValues> = BaseField<T> & {
  type: "switch";
};

/* -------------------------------------------------------------------------- */
/* FORM FIELD UNION                                                           */
/* -------------------------------------------------------------------------- */

export type FormField<T extends FieldValues> =
  | TextField<T>
  | IconField<T>
  | TextareaField<T>
  | FileField<T>
  | SelectField<T>
  | MultiSelectField<T>
  | CheckboxField<T>
  | SwitchField<T>
  | EquipmentField<T>
  | ActivitiesField<T>;

/* -------------------------------------------------------------------------- */
/* REGISTERED INPUT PROPS                                                     */
/* -------------------------------------------------------------------------- */

export interface RegistryInputProps<T extends FieldValues = any> {
  field: FormField<T>;
  register: UseFormRegister<T>;
  setValue: UseFormSetValue<T>;
  watch: UseFormWatch<T>;
  error?: string;
  disabled?: boolean;
}

/* -------------------------------------------------------------------------- */
/* CONTROLLED INPUT PROPS                                                     */
/* -------------------------------------------------------------------------- */

export interface ControlledRegistryInputProps<T extends FieldValues = any> {
  field: FormField<T>;
  control: Control<T>;
  error?: string;
  disabled?: boolean;
}

/* -------------------------------------------------------------------------- */
/* REGISTRY COMPONENT TYPES                                                   */
/* -------------------------------------------------------------------------- */

export type RegisteredInputComponent = ComponentType<RegistryInputProps<any>>;

export type ControlledInputComponent = ComponentType<
  ControlledRegistryInputProps<any>
>;

export type InputRegistry = {
  registered: Partial<Record<RegisteredFieldType, RegisteredInputComponent>>;

  controlled: Partial<Record<ControlledFieldType, ControlledInputComponent>>;
};

/* -------------------------------------------------------------------------- */
/* FORM FIELD RENDERER PROPS                                                  */
/* -------------------------------------------------------------------------- */

export interface FormFieldsProps<
  TInput extends FieldValues,
  TContext = unknown,
  TOutput extends FieldValues = TInput
> {
  fields: FormField<TInput>[];
  register: UseFormRegister<TInput>;
  control: Control<TInput, TContext, TOutput>;
  setValue: UseFormSetValue<TInput>;
  watch: UseFormWatch<TInput>;
  errors: FieldErrors<TInput>;
  containerClassName?: string;
  disabled?: boolean;
}
/* -------------------------------------------------------------------------- */
/* FORM SUBMISSION RESULT                                                     */
/* -------------------------------------------------------------------------- */

export interface SubmitResults<TData = unknown> {
  success: boolean;
  message?: string;
  errors?: Record<string, string | string[]>;
  data?: TData;
}

/* -------------------------------------------------------------------------- */
/* REUSABLE FORM PROPS                                                        */
/* -------------------------------------------------------------------------- */

/* -------------------------------------------------------------------------- */
/* REUSABLE FORM PROPS                                                        */
/* -------------------------------------------------------------------------- */

export interface FormProps<TSchema extends FormSchema> {
  schema: TSchema;

  fields: FormField<FormInput<TSchema>>[];

  form?: UseFormReturn<FormInput<TSchema>, unknown, FormOutput<TSchema>>;

  defaultValues?: DefaultValues<FormInput<TSchema>>;

  onSubmit: (data: FormOutput<TSchema>) => Promise<SubmitResults>;

  onError?: SubmitErrorHandler<FormInput<TSchema>>;

  mode?: UseFormProps<FormInput<TSchema>, unknown, FormOutput<TSchema>>["mode"];

  reValidateMode?: UseFormProps<
    FormInput<TSchema>,
    unknown,
    FormOutput<TSchema>
  >["reValidateMode"];

  disabled?: boolean;
  submitLabel?: ReactNode;
  submittingLabel?: ReactNode;
  showSubmitButton?: boolean;
  className?: string;
  containerClassName?: string;
  fieldsClassName?: string;
  submitButtonClassName?: string;
  children?: ReactNode;
}
