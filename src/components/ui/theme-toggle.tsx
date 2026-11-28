"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className = "" }: ThemeToggleProps) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";
  const isSystem = mounted && theme === "system";

  return (
    <div
      className={`flex items-center gap-1 border-r border-border pr-3 ${className}`}
    >
      {/* Light / Dark toggle */}
      <button
        type="button"
        onClick={() => setTheme(isDark ? "light" : "dark")}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        title={isDark ? "Switch to light mode" : "Switch to dark mode"}
        className={`flex size-9 items-center justify-center rounded-lg transition-colors ${
          !isSystem
            ? "bg-accent text-accent-foreground"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        }`}
      >
        {isDark ? (
          <Sun className="size-4" strokeWidth={1.8} />
        ) : (
          <Moon className="size-4" strokeWidth={1.8} />
        )}
      </button>

      {/* Follow system preference */}
      <button
        type="button"
        onClick={() => setTheme("system")}
        aria-label="Use system theme"
        aria-pressed={isSystem}
        title="Use system theme"
        className={`flex size-9 items-center justify-center rounded-lg transition-colors ${
          isSystem
            ? "bg-accent text-accent-foreground"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        }`}
      >
        <Monitor className="size-4" strokeWidth={1.8} />
      </button>
    </div>
  );
}

export default ThemeToggle;
