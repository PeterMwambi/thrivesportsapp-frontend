import type { Metadata } from "next";

import { LoginForm } from "@/app/client/login";

export const metadata: Metadata = {
  title: "Log in"
};

export default function LoginPage() {
  return <LoginForm />;
}
