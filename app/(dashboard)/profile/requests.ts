import axios from "axios";
import api from "@/src/lib/api";

import type { SubmitResults } from "@/src/types/form";
import type { ChangePasswordFormInput, ProfileFormInput } from "./schema";

interface UpdatedProfile {
  id: number;
  name: string;
  email: string;
  image_url: string | null;
  coach?: {
    id: number;
    firstname?: string | null;
    lastname?: string | null;
    phone_number?: string | null;
    gender?: string | null;
  } | null;
}

interface LaravelProfileResponse {
  data: UpdatedProfile;
  message?: string;
}

interface LaravelErrorResponse {
  message?: string;
  errors?: Record<string, string | string[]>;
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<LaravelErrorResponse>(error)) {
    return error.response?.data?.message ?? fallback;
  }

  return fallback;
}

function getValidationErrors(
  error: unknown
): Record<string, string | string[]> | undefined {
  if (axios.isAxiosError<LaravelErrorResponse>(error)) {
    return error.response?.data?.errors;
  }

  return undefined;
}

function getSubmitError<TData = unknown>(
  error: unknown,
  fallback: string
): SubmitResults<TData> {
  return {
    success: false,
    message: getErrorMessage(error, fallback),
    errors: getValidationErrors(error)
  };
}

/* -------------------------------------------------------------------------- */
/* UPDATE PROFILE                                                             */
/* -------------------------------------------------------------------------- */

export async function updateProfileRequest(
  values: ProfileFormInput,
  isCoach: boolean
): Promise<SubmitResults<UpdatedProfile>> {
  try {
    const formData = new FormData();

    formData.append("name", values.name.trim());
    formData.append("email", values.email.trim());

    // Coach-specific fields
    if (isCoach) {
      formData.append("firstname", values.firstname?.trim() ?? "");
      formData.append("lastname", values.lastname?.trim() ?? "");
      formData.append("phone_number", values.phone_number?.trim() ?? "");
      formData.append("gender", values.gender?.trim() ?? "");
    }

    // Profile image fields apply to BOTH administrators and coaches
    if (values.image instanceof File) {
      formData.append("image", values.image);
    }

    if (values.remove_image) {
      formData.append("remove_image", "1");
    }

    // Laravel method spoofing for multipart requests
    formData.append("_method", "PUT");

    console.log("Profile image:", {
      value: values.image,
      isFile: values.image instanceof File,
      name: values.image instanceof File ? values.image.name : null,
      size: values.image instanceof File ? values.image.size : null
    });

    const response = await api.post<LaravelProfileResponse>(
      "/api/v1/profile",
      formData
    );

    return {
      success: true,
      message:
        response.data.message ?? "Your profile has been updated successfully.",
      data: response.data.data
    };
  } catch (error) {
    return getSubmitError<UpdatedProfile>(
      error,
      "Unable to update your profile."
    );
  }
}

/* -------------------------------------------------------------------------- */
/* CHANGE PASSWORD                                                            */
/* -------------------------------------------------------------------------- */

export async function changePasswordRequest(
  values: ChangePasswordFormInput
): Promise<SubmitResults> {
  try {
    await api.put("/api/v1/profile/password", {
      current_password: values.current_password,
      new_password: values.new_password,
      new_password_confirmation: values.new_password_confirmation
    });

    return {
      success: true,
      message: "Your password has been changed successfully."
    };
  } catch (error) {
    return getSubmitError(error, "Unable to change your password.");
  }
}
