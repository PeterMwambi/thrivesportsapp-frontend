import type { FormField } from "@/src/types/form";
import type { CoachFormInput } from "./schema";

export const genderOptions = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" }
];

export const coachFields: FormField<CoachFormInput>[] = [
  {
    name: "firstname",
    type: "text",
    label: "First name",
    autoComplete: "given-name",
    required: true
  },
  {
    name: "lastname",
    type: "text",
    label: "Last name",
    autoComplete: "family-name",
    required: true
  },
  {
    name: "email",
    type: "email",
    label: "Email address",
    autoComplete: "email",
    required: true
  },
  {
    name: "phone_number",
    type: "tel",
    label: "Phone number",
    autoComplete: "tel"
  },
  {
    name: "gender",
    type: "select",
    label: "Gender",
    placeholder: "Select gender",
    options: genderOptions
  }
];
