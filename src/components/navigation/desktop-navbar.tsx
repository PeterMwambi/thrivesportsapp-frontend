"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Breadcrumb } from "@/src/components/navigation/breadcrumb";
import { ChevronDown } from "lucide-react";
import { ProfileDropdown } from "@/src/components/navigation/profile-dropdown";
import { toast } from "sonner";

import type { AuthUser } from "@/src/lib/auth";
import { logout } from "@/src/lib/auth";
import ThemeToggle from "../ui/theme-toggle";

interface DesktopNavbarProps {
  user: AuthUser;
}

export function DesktopNavbar({ user }: DesktopNavbarProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [mounted, setMounted] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const initials = user.name.trim().charAt(0).toUpperCase() || "A";

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setProfileOpen(false);
  }, [pathname]);

  async function handleLogout() {
    try {
      setLoggingOut(true);

      await logout();

      toast.success("You have been logged out successfully.");

      router.replace("/login");
      router.refresh();
    } catch {
      toast.error("Unable to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="relative z-40 flex py-4 shrink-0 items-center justify-between border-b border-border pl-4">
      {/* Breadcrumb */}
      <div className="flex min-w-0 items-center">
        <Breadcrumb />
      </div>

      {/* Navbar actions */}
      <div className="flex shrink-0 items-center gap-3">
        {/* Theme controls */}
        <ThemeToggle />

        {/* Profile dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((open) => !open)}
            aria-label="Open profile menu"
            aria-expanded={profileOpen}
            className="flex items-center gap-2 rounded-xl px-2 py-1.5 transition-colors hover:bg-muted"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
              {initials}
            </span>

            <span className="hidden flex-col items-start sm:flex">
              <span className="max-w-36 truncate text-sm font-semibold text-foreground">
                {user.name}
              </span>

              <span className="text-xs text-muted-foreground">
                Administrator
              </span>
            </span>

            <ChevronDown
              className={`size-4 text-muted-foreground transition-transform ${
                profileOpen ? "rotate-180" : ""
              }`}
              strokeWidth={1.7}
            />
          </button>

          <ProfileDropdown
            user={user}
            open={profileOpen}
            loggingOut={loggingOut}
            onClose={() => setProfileOpen(false)}
            onLogout={handleLogout}
          />
        </div>
      </div>
    </header>
  );
}

export default DesktopNavbar;
