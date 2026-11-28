import axios from "axios";

import { forgotPassword } from "@/src/lib/auth";

import type { ForgotPasswordFormOutput } from "./schema";

export async function forgotPasswordRequest(
  values: ForgotPasswordFormOutput
): Promise<void> {
  try {
    await forgotPassword(values.email.trim());
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const response = error.response?.data;

      const validationErrors = response?.errors as
        | Record<string, string[]>
        | undefined;

      if (validationErrors) {
        const firstError = Object.values(validationErrors)[0]?.[0];

        throw new Error(firstError || "Please check your details.");
      }

      throw new Error(
        response?.message || "Unable to process your request. Please try again."
      );
    }

    throw new Error("Something went wrong. Please try again.");
  }
}
