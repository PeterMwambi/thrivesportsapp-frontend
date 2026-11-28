import type { ReactNode } from "react";

import { AuthGuard } from "@/src/components/auth/shield";
import { AdminShell } from "./admin";

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <AuthGuard>
      <AdminShell>{children}</AdminShell>
    </AuthGuard>
  );
}
