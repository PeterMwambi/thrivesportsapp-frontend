import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { Footer } from "@/src/components/ui/footer";

export default function Home() {
  return (
    <main className="thrive-page-wash thrive-sports-doodle relative flex min-h-screen flex-col items-center justify-center overflow-hidden">
      {/* Welcome content */}
      <div className="relative z-10 flex w-full max-w-xl flex-col mt-12 items-center text-center">
        {/* Brand mark */}
        {/* Brand logo */}
        <div className="relative mb-8 h-24 w-48">
          <Image
            src="/logo.png"
            alt="Thrive Sports Kenya"
            fill
            priority
            sizes="192px"
            className="object-contain object-center"
          />
        </div>

        {/* Heading */}
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-primary">
          Thrive Sports Kenya
        </p>

        <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-6xl">
          Welcome to
          <span className="mt-2 block text-primary">Thrive Sports.</span>
        </h1>

        <p className="mt-6 max-w-md text-base leading-7 text-muted-foreground sm:text-lg">
          Inspiring growth, building talent, and creating opportunities through
          sports.
        </p>

        {/* Login */}
        <Link
          href="/login"
          className="thrive-primary-action group mt-10 inline-flex h-12 items-center justify-center gap-3 rounded-xl px-8 text-sm font-semibold transition-all duration-200 hover:brightness-95"
        >
          Login to your account
          <ArrowRight
            size={17}
            className="transition-transform duration-200 group-hover:translate-x-1"
          />
        </Link>
      </div>

      <Footer />
    </main>
  );
}
