import axios from "axios";

import { login } from "@/src/lib/auth";

import type { LoginFormOutput } from "./schema";

function getDashboardPath(role: string): string {
  switch (role) {
    case "administrator":
      return "/admin/dashboard";

    case "coach":
      return "/coach/dashboard";

    default:
      return "/login";
  }
}

export async function loginRequest(values: LoginFormOutput): Promise<string> {
  try {
    const user = await login(values.email.trim(), values.password);

    if (user.must_change_password) {
      return "/change-password";
    }

    return getDashboardPath(user.role);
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
        response?.message ||
          "Unable to log in. Please check your email and password."
      );
    }

    throw new Error("Something went wrong. Please try again.");
  }
}
