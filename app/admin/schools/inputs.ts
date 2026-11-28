import type { FormField } from "@/src/types/form";
import type { SchoolFormInput } from "./schema";

export const schoolFields: FormField<SchoolFormInput>[] = [
  {
    name: "name",
    type: "text",
    label: "Name",
    autoComplete: "organization",
    required: true
  },
  {
    name: "email",
    type: "email",
    label: "Email address",
    autoComplete: "email"
  },
  {
    name: "phone",
    type: "tel",
    label: "Phone number",
    autoComplete: "tel"
  }
];
