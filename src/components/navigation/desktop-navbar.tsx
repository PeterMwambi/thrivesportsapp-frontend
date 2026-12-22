"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Breadcrumb } from "@/src/components/navigation/breadcrumb";
import { ChevronDown } from "lucide-react";
import { ProfileDropdown } from "@/src/components/navigation/profile-dropdown";
import type { AuthUser } from "@/src/lib/auth";
import { handleLogout } from "@/src/lib/logout";

interface DesktopNavbarProps {
  user: AuthUser;
}

export function DesktopNavbar({ user }: DesktopNavbarProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [mounted, setMounted] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const initials =
    user.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "A";

  const roleLabel =
    {
      administrator: "Administrator",
      coach: "Coach"
    }[user.role] ?? "User";

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setProfileOpen(false);
  }, [pathname]);

  return (
    <header className="relative z-40 flex shrink-0 items-center justify-between border-b border-border px-4 py-4">
      {/* Breadcrumb */}
      <div className="flex min-w-0 items-center">
        <Breadcrumb />
      </div>

      {/* Navbar actions */}
      <div className="flex shrink-0 items-center gap-3">
        {/* Profile dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((open) => !open)}
            aria-label="Open profile menu"
            aria-expanded={profileOpen}
            className="flex items-center gap-2 rounded-xl px-2 py-1.5 transition-colors hover:bg-muted"
          >
            <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-primary text-sm font-semibold text-primary-foreground">
              {user.image_url ? (
                <img
                  src={user.image_url}
                  alt={`${user.name} profile`}
                  className="size-full object-cover"
                />
              ) : (
                initials
              )}
            </span>

            <span className="hidden flex-col items-start sm:flex">
              <span className="max-w-36 truncate text-sm font-semibold text-foreground">
                {user.name}
              </span>

              <span className="text-xs text-muted-foreground">{roleLabel}</span>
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
            onLogout={() =>
              handleLogout({
                router,
                setLoggingOut
              })
            }
            roleLabel={roleLabel}
          />
        </div>
      </div>
    </header>
  );
}

export default DesktopNavbar;
