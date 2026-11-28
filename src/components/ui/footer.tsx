import { Heart } from "lucide-react";
import { CopyrightYear } from "@/src/components/ui/copyright-year";
import { cn } from "cn";

interface FooterProps {
  className?: string;
  justifyBetween?: boolean;
}

export function Footer({ className, justifyBetween = false }: FooterProps) {
  return (
    <footer
      className={cn(
        `${justifyBetween ? "justify-between" : "justify-center"}`,
        "mt-auto flex w-full flex-col items-center md:pl-4 md:pr-6 gap-1.5 border-t border-muted bg-light py-5 text-xs text-muted-foreground sm:flex-row",
        className
      )}
    >
      <CopyrightYear />

      <span className="inline-flex items-center gap-1">
        Made with
        <Heart className="size-3" />
        by DPZ Technologies
      </span>
    </footer>
  );
}
