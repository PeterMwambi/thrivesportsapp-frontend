import type { ReactNode } from "react";

import { Footer } from "@/src/components/ui/footer";

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <main className="thrive-page-wash thrive-sports-doodle flex min-h-screen flex-1 flex-col items-center pt-29.5">
      <div className="w-full max-w-92.5 p-3 md:p-0">
        {/* Brand header */}
        <div className="thrive-gradient flex items-center justify-center px-4 py-6">
          <h1 className="text-center text-2xl font-bold tracking-tight text-white">
            Thrive Sports Kenya
          </h1>
        </div>

        {/* Authentication card */}
        <section className="thrive-card my-6 px-4 py-8">{children}</section>
      </div>

      {/* Footer */}
      <Footer />
    </main>
  );
}
