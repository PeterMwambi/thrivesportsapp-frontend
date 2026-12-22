import type { Metadata } from "next";

import { ForgotPasswordForm } from "@/app/(auth)/forgot-password";

export const metadata: Metadata = {
  title: "Forgot Password"
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
