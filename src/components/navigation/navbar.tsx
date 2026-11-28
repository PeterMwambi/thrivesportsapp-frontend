"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { ProfileDropdown } from "@/src/components/navigation/profile-dropdown";
import {
  CalendarDays,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  ContactRound,
  LayoutDashboard,
  Menu,
  School,
  UserRound,
  UsersRound,
  X
} from "lucide-react";
import { ThemeToggle } from "@/src/components/ui/theme-toggle";
import { toast } from "sonner";

import type { AuthUser } from "@/src/lib/auth";
import { logout } from "@/src/lib/auth";

interface AdminNavbarProps {
  user: AuthUser;
}

const navigationItems = [
  {
    label: "Dashboard",
    href: "/admin/dashboard",
    icon: LayoutDashboard
  },
  {
    label: "Schools",
    href: "/admin/schools",
    icon: School
  },
  {
    label: "Term",
    href: "/admin/terms",
    icon: CalendarDays
  },
  {
    label: "Groups",
    href: "/admin/groups",
    icon: UsersRound
  },
  {
    label: "Coaches",
    href: "/admin/coaches",
    icon: ContactRound
  },
  {
    label: "Students",
    href: "/admin/students",
    icon: UserRound
  },
  {
    label: "Session plans",
    href: "/admin/session-plans",
    icon: ClipboardList
  },
  {
    label: "Attendance",
    href: "/admin/attendance",
    icon: ClipboardCheck
  }
];

export function Navbar({ user }: AdminNavbarProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const initials = user.name.trim().charAt(0).toUpperCase() || "A";

  useEffect(() => {
    setMenuOpen(false);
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
    <div
      className={
        menuOpen
          ? "fixed inset-0 z-50 flex min-h-dvh flex-col overflow-y-auto thrive-gradient px-4 pb-8"
          : "relative w-full thrive-gradient px-4"
      }
    >
      {/* Navbar header */}
      <header className="relative flex w-full items-center justify-between py-6">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => {
              setMenuOpen((open) => !open);
              setProfileOpen(false);
            }}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            className="flex size-6 items-center justify-center text-white transition-opacity hover:opacity-80"
          >
            {menuOpen ? (
              <X className="size-6" strokeWidth={1.5} />
            ) : (
              <Menu className="size-6" strokeWidth={1.5} />
            )}
          </button>

          {/* Brand */}
          <Link
            href="/admin/dashboard"
            aria-label="Thrive Sports Kenya dashboard"
            className="flex flex-col items-center justify-center rounded-[20px] border border-white/80 p-2 text-sm leading-normal text-white"
          >
            <span>Thrive</span>
            <span>Sports</span>
            <span>Kenya</span>
          </Link>
        </div>

        {/* Theme toggle */}
        <ThemeToggle className="ml-auto mr-2" />

        {/* Profile */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((open) => !open);
              setMenuOpen(menuOpen);
            }}
            aria-label="Open profile menu"
            aria-expanded={profileOpen}
            className="flex items-center justify-end gap-1"
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-white text-xl font-semibold text-black">
              {initials}
            </span>

            <ChevronDown
              className={`size-4 text-white transition-transform ${
                profileOpen ? "rotate-180" : ""
              }`}
              strokeWidth={1.5}
            />
          </button>

          {/* Profile dropdown */}
          <ProfileDropdown
            user={user}
            open={profileOpen}
            loggingOut={loggingOut}
            onClose={() => setProfileOpen(false)}
            onLogout={handleLogout}
          />
        </div>
      </header>

      {/* Navigation items */}
      {menuOpen && (
        <nav
          aria-label="Admin navigation"
          className="flex w-full flex-1 flex-col gap-4"
        >
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="flex w-full items-center justify-between gap-2 py-4 text-white transition-colors hover:bg-white/10"
              >
                <span className="flex min-w-0 flex-1 items-center gap-2">
                  <Icon className="size-6 shrink-0" strokeWidth={1.5} />

                  <span className="text-xl font-semibold leading-normal">
                    {item.label}
                  </span>
                </span>

                <ChevronRight className="size-4 shrink-0" strokeWidth={1.5} />
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}

export default Navbar;
