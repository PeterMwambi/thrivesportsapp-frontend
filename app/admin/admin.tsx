"use client";

import type { ReactNode } from "react";

import { LoaderCircle } from "lucide-react";

import { useAuthUser } from "@/src/components/auth/shield";

import { Navbar } from "@/src/components/navigation/navbar";
import { Sidebar } from "@/src/components/navigation/sidebar";
import { DesktopNavbar } from "@/src/components/navigation/desktop-navbar";
import { Footer } from "@/src/components/ui/footer";

interface AdminShellProps {
  children: ReactNode;
}

export function AdminShell({ children }: AdminShellProps) {
  const user = useAuthUser();

  if (!user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="thrive-page-wash thrive-sports-doodle flex min-h-dvh md:h-dvh md:min-h-0 md:overflow-hidden">
      <Sidebar />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col md:h-dvh">
        {/* Mobile navbar */}
        <div className="shrink-0 md:hidden">
          <Navbar user={user} />
        </div>

        {/* Desktop navbar */}
        <div className="hidden shrink-0 md:block">
          <DesktopNavbar user={user} />
        </div>

        {/* Independently scrollable page content */}
        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto mt-4">
          {children}
        </main>

        {/* Footer */}
        <Footer className="bg-transparent" justifyBetween={true} />
      </div>
    </div>
  );
}

export default AdminShell;
