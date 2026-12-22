import type { FormField } from "@/src/types/form";

import type { ChangePasswordFormInput, ProfileFormInput } from "./schema";

/* -------------------------------------------------------------------------- */
/* PROFILE FIELDS                                                             */
/* -------------------------------------------------------------------------- */

export function createProfileFields(
  imageUrl?: string | null
): FormField<ProfileFormInput>[] {
  return [
    {
      name: "image",
      type: "file",
      label: "Profile image",
      accept: "image/jpeg,image/png,image/webp",
      currentImageUrl: imageUrl,
      gridClassName: "md:col-start-1 md:row-start-1 md:row-span-4"
    },
    {
      name: "firstname",
      type: "text",
      label: "First name",
      placeholder: "Enter your first name",
      autoComplete: "given-name",
      required: true,
      gridClassName: "md:col-start-2 md:row-start-1"
    },
    {
      name: "lastname",
      type: "text",
      label: "Last name",
      placeholder: "Enter your last name",
      autoComplete: "family-name",
      required: true,
      gridClassName: "md:col-start-3 md:row-start-1"
    },
    {
      name: "phone_number",
      type: "tel",
      label: "Phone number",
      placeholder: "Enter your phone number",
      autoComplete: "tel",
      gridClassName: "md:col-start-2 md:row-start-2"
    },
    {
      name: "email",
      type: "email",
      label: "Email address",
      placeholder: "Enter your email address",
      autoComplete: "email",
      required: true,
      gridClassName: "md:col-start-3 md:row-start-2"
    },
    {
      name: "gender",
      type: "text",
      label: "Gender",
      placeholder: "Enter your gender",
      gridClassName: "md:col-start-2 md:row-start-3"
    }
  ];
}

/* -------------------------------------------------------------------------- */
/* CHANGE PASSWORD FIELDS                                                     */
/* -------------------------------------------------------------------------- */

export const changePasswordFields: FormField<ChangePasswordFormInput>[] = [
  {
    name: "current_password",
    type: "password",
    label: "Current password",
    autoComplete: "current-password",
    required: true
  },
  {
    name: "new_password",
    type: "password",
    label: "New password",
    autoComplete: "new-password",
    required: true
  },
  {
    name: "new_password_confirmation",
    type: "password",
    label: "Confirm new password",
    autoComplete: "new-password",
    required: true
  }
];
