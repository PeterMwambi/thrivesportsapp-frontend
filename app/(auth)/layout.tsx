"use client";

import type { ReactNode } from "react";
import Image from "next/image";

import { Footer } from "@/src/components/ui/footer";

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <main className="thrive-page-wash thrive-sports-doodle flex min-h-screen flex-1 flex-col items-center pt-8 md:pt-24">
      <div className="w-full max-w-92.5 p-4 md:p-0">
        {/* Brand header */}
        <div className="flex items-center justify-center px-4">
          <div className="relative h-24 w-48">
            <Image
              src="/logo.png"
              alt="Thrive Sports Kenya"
              fill
              priority
              sizes="192px"
              className="object-contain object-center"
            />
          </div>
        </div>

        {/* Authentication card */}
        <section className="thrive-card my-6 px-4 py-8">{children}</section>
      </div>

      {/* Footer */}
      <Footer />
    </main>
  );
}
