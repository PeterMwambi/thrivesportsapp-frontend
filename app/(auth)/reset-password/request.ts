import axios from "axios";

import { resetPassword } from "@/src/lib/auth";

import type { ResetPasswordFormOutput } from "./schema";

export async function resetPasswordRequest(
  values: ResetPasswordFormOutput
): Promise<void> {
  try {
    await resetPassword(values);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const response = error.response?.data;

      const validationErrors = response?.errors as
        | Record<string, string[]>
        | undefined;

      if (validationErrors) {
        const firstError = Object.values(validationErrors)[0]?.[0];

        throw new Error(firstError || "Please check your password details.");
      }

      throw new Error(
        response?.message ||
          "Unable to reset your password. The link may have expired."
      );
    }

    throw new Error("Something went wrong. Please try again.");
  }
}
