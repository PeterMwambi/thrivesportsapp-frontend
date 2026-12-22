"use client";

import Link from "next/link";

import { ChevronRight, LoaderCircle } from "lucide-react";

import type { AuthUser } from "@/src/lib/auth";
import ThemeToggle from "../ui/theme-toggle";

interface ProfileDropdownProps {
  user: AuthUser;
  open: boolean;
  loggingOut: boolean;
  onClose: () => void;
  onLogout: () => void;
  profileHref?: string;
  roleLabel?: string;
}

export function ProfileDropdown({
  user,
  open,
  loggingOut,
  onClose,
  onLogout,
  profileHref = "/profile",
  roleLabel = "Administrator"
}: ProfileDropdownProps) {
  if (!open) return null;

  const initials = user.name.trim().charAt(0).toUpperCase() || "A";

  return (
    <div className="absolute right-0 top-15.75 z-50 flex w-50 flex-col items-center gap-4 rounded-[10px] border border-border bg-light p-4 text-card-foreground shadow-[0_1px_6.8px_rgba(40,40,46,0.15)]">
      {/* User information */}
      <div className="flex w-full flex-col items-center gap-2 pb-3 border-b border-muted">
        <span className="flex size-12 items-center justify-center rounded-full border border-border bg-muted text-base font-medium text-foreground">
          {initials}
        </span>

        <p className="max-w-full truncate text-center text-xl font-semibold text-foreground">
          {user.name}
        </p>

        <p className="text-sm text-muted-foreground">{roleLabel}</p>

        <div className="flex justify-center items-center">
          {/* Theme toggle */}
          <ThemeToggle className="ml-auto mr-2" />
        </div>
      </div>

      {/* My Profile */}
      <Link
        href={profileHref}
        onClick={onClose}
        className="flex w-full items-center justify-between pt-3 text-foreground transition-colors hover:text-primary"
      >
        My Profile
        <ChevronRight className="size-4 text-muted-foreground" />
      </Link>

      {/* Log out */}
      <button
        type="button"
        onClick={onLogout}
        disabled={loggingOut}
        className="flex w-full items-center justify-between pt-3 text-foreground transition-colors hover:text-destructive disabled:opacity-60"
      >
        Log out
        {loggingOut ? (
          <LoaderCircle className="size-4 animate-spin" />
        ) : (
          <ChevronRight className="size-4 text-muted-foreground" />
        )}
      </button>
    </div>
  );
}

export default ProfileDropdown;
