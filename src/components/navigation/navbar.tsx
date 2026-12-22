"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ProfileDropdown } from "@/src/components/navigation/profile-dropdown";
import { ChevronDown, ChevronRight, Menu, X } from "lucide-react";
import type { AuthUser } from "@/src/lib/auth";
import { getNavigationItems } from "./routes";
import { handleLogout } from "@/src/lib/logout";

interface AdminNavbarProps {
  user: AuthUser;
}

export function Navbar({ user }: AdminNavbarProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const visibleNavigationItems = getNavigationItems(user.role);
  const initials =
    user.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "A";

  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <>
      {/* Navbar */}
      <header className="fixed inset-x-0 top-0 z-40 thrive-gradient px-4">
        <div className="flex w-full items-center justify-between py-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => {
                setMenuOpen((open) => !open);
                setProfileOpen(false);
              }}
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={menuOpen}
              aria-controls="admin-sidebar"
              className="flex size-9 items-center justify-center text-white transition-opacity hover:opacity-80"
            >
              {menuOpen ? (
                <X className="size-6" strokeWidth={1.5} />
              ) : (
                <Menu className="size-6" strokeWidth={1.5} />
              )}
            </button>

            <Link
              href="/dashboard"
              aria-label="Thrive Sports Kenya dashboard"
              className="relative h-14 w-36 shrink-0"
            >
              <Image
                src="/logo.png"
                alt="Thrive Sports Kenya"
                fill
                priority
                sizes="144px"
                className="object-contain object-left"
              />
            </Link>
          </div>

          {/* Profile */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((open) => !open);
                setMenuOpen(false);
              }}
              aria-label="Open profile menu"
              aria-expanded={profileOpen}
              className="flex items-center justify-end gap-2"
            >
              <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/40 bg-white text-sm font-semibold text-primary">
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

              <ChevronDown
                className={`size-4 text-white transition-transform ${
                  profileOpen ? "rotate-180" : ""
                }`}
                strokeWidth={1.5}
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
            />
          </div>
        </div>
      </header>

      {/* Sidebar overlay */}
      <div
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 ${
          menuOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />

      {/* Sidebar */}
      <aside
        id="admin-sidebar"
        aria-label="Admin navigation"
        aria-hidden={!menuOpen}
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(85vw,320px)] flex-col thrive-gradient shadow-xl transition-transform duration-300 ease-in-out ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Sidebar header */}
        <div className="flex items-center justify-between border-b border-white/15 px-5 py-5">
          <div className="relative h-14 w-40 shrink-0">
            <Image
              src="/logo.png"
              alt="Thrive Sports Kenya"
              fill
              priority
              sizes="160px"
              className="object-contain object-left"
            />
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close navigation"
            className="flex size-8 items-center justify-center rounded-lg text-white transition-colors hover:bg-white/10"
          >
            <X className="size-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
          {visibleNavigationItems.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            // coachHiddenRoutes.map(route => {

            // })
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                tabIndex={menuOpen ? 0 : -1}
                className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3 transition-colors ${
                  active
                    ? "bg-white/15 text-white"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Icon className="size-5 shrink-0" strokeWidth={1.5} />

                  <span className="text-sm font-medium">{item.label}</span>
                </span>

                <ChevronRight className="size-4 shrink-0" strokeWidth={1.5} />
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}

export default Navbar;
