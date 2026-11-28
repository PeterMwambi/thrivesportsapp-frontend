import type { FormField } from "@/src/types/form";
import type { ForgotPasswordFormInput } from "./schema";

export const forgotPasswordFields: FormField<ForgotPasswordFormInput>[] = [
  {
    name: "email",
    type: "icon-email",
    label: "Email address",
    placeholder: "Email address",
    autoComplete: "email",
    required: true,
    labelPosition: "hidden"
  }
];
