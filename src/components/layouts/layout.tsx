import type { ReactNode } from "react";

import { AuthGuard } from "@/src/components/auth/shield";
import { AppShell } from "./shell";

interface AuthenticatedLayoutProps {
  children: ReactNode;
}

export default function AuthenticatedLayout({
  children
}: AuthenticatedLayoutProps) {
  return (
    <AuthGuard>
      <AppShell>{children}</AppShell>
    </AuthGuard>
  );
}
