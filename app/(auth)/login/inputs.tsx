import type { FormField } from "@/src/types/form";
import { LoginFormInput } from "./schema";

export const loginFields: FormField<LoginFormInput>[] = [
  {
    name: "email",
    type: "icon-email",
    label: "Email address",
    placeholder: "Email address",
    autoComplete: "email",
    required: true,
    labelPosition: "hidden"
  },
  {
    name: "password",
    type: "icon-password",
    label: "Password",
    placeholder: "Password",
    autoComplete: "current-password",
    required: true,
    labelPosition: "hidden"
  }
];
