"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ChevronRight, Home } from "lucide-react";

interface BreadcrumbProps {
  className?: string;
}

const routeLabels: Record<string, string> = {
  admin: "Dashboard",
  schools: "Schools",
  terms: "Terms",
  groups: "Groups",
  coaches: "Coaches",
  students: "Students",
  "session-plans": "Session Plans",
  attendance: "Attendance",
  profile: "My Profile",
  create: "Create",
  edit: "Edit"
};

const nonClickableSegments = ["lists", "sessions"];

export function Breadcrumb({ className = "" }: BreadcrumbProps) {
  const pathname = usePathname();

  const segments = pathname.split("/").filter(Boolean);

  const breadcrumbItems = segments.map((segment, index) => ({
    segment,
    label:
      routeLabels[segment] ??
      decodeURIComponent(segment)
        .replace(/-/g, " ")
        .replace(/\b\w/g, (character) => character.toUpperCase()),
    href: `/${segments.slice(0, index + 1).join("/")}`
  }));

  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex min-w-0 items-center gap-2 text-sm ${className}`}
    >
      <Link
        href="/dashboard"
        aria-label="Dashboard"
        className="flex gap-1 shrink-0 items-center text-muted-foreground transition-colors hover:text-primary"
      >
        <Home className="size-3.5" strokeWidth={1.8} />
        <span>Dashboard</span>
      </Link>

      {breadcrumbItems
        .filter((item) => item.label !== "Dashboard")
        .map((item, index, items) => {
          const isLast = index === items.length - 1;
          const isNonClickable = nonClickableSegments.includes(item.segment);

          return (
            <div key={item.href} className="flex min-w-0 items-center gap-2">
              <ChevronRight className="size-3.5 shrink-0 text-muted-foreground/60" />

              {isLast || isNonClickable ? (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className={`truncate ${
                    isLast
                      ? "font-semibold text-foreground"
                      : "text-muted-foreground"
                  }`}
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="truncate text-muted-foreground transition-colors hover:text-primary"
                >
                  {item.label}
                </Link>
              )}
            </div>
          );
        })}
    </nav>
  );
}

export default Breadcrumb;
