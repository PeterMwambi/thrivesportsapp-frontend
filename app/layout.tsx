import type { Metadata } from "next";
import { Toaster } from "sonner";

import { ThemeProvider } from "@/src/components/providers/theme-provider";

import "./globals.css";
import QueryProvider from "@/src/components/providers/query-provider";
import { notoSans } from "./fonts";

export const metadata: Metadata = {
  title: {
    default: "Thrive Sports Kenya",
    template: "%s | Thrive Sports Kenya"
  },
  description: "Thrive Sports Kenya management platform."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${notoSans.className} h-full antialiased thrive-page-wash`}
    >
      <body className="flex min-h-full flex-col">
        <ThemeProvider>
          <QueryProvider>{children}</QueryProvider>

          <Toaster
            position="top-right"
            closeButton={false}
            richColors={false}
            theme="system"
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
