"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";

import {
  CalendarDays,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  ContactRound,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  School,
  UserRound,
  UsersRound
} from "lucide-react";

const navigationItems = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Schools", href: "/admin/schools", icon: School },
  { label: "Term", href: "/admin/terms", icon: CalendarDays },
  { label: "Groups", href: "/admin/groups", icon: UsersRound },
  { label: "Coaches", href: "/admin/coaches", icon: ContactRound },
  { label: "Students", href: "/admin/students", icon: UserRound },
  { label: "Session plans", href: "/admin/session-plans", icon: ClipboardList },
  { label: "Attendance", href: "/admin/attendance", icon: ClipboardCheck }
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`sticky top-0 hidden h-dvh shrink-0 flex-col overflow-visible thrive-gradient text-white transition-[width] duration-300 ease-in-out md:flex ${
        collapsed ? "w-20" : "w-65"
      }`}
    >
      {/* Sidebar header */}
      <div
        className={`flex h-25 shrink-0 items-center justify-start border-b border-white/15 ${
          collapsed ? "px-3" : "px-5"
        }`}
      >
        <Link
          href="/admin/dashboard"
          aria-label="Thrive Sports Kenya dashboard"
          className={`flex items-center justify-center rounded-[16px] border border-white/80 text-sm leading-tight text-white transition-all ${
            collapsed ? "size-12" : "px-4 py-2"
          }`}
        >
          {collapsed ? (
            <span className="text-lg font-bold">T</span>
          ) : (
            <span className="text-center">
              <span className="block">Thrive</span>
              <span className="block">Sports</span>
              <span className="block">Kenya</span>
            </span>
          )}
        </Link>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Admin navigation"
        className={`flex min-h-0 flex-1 flex-col gap-2 py-6 ${
          collapsed ? "items-center px-3" : "px-4"
        }`}
      >
        {navigationItems.map((item) => {
          const Icon = item.icon;

          const active =
            pathname === item.href ||
            (item.href !== "/admin/dashboard" &&
              pathname.startsWith(`${item.href}/`));

          return (
            <div key={item.href} className="group relative w-full">
              <Link
                href={item.href}
                aria-label={collapsed ? item.label : undefined}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-12 items-center rounded-xl transition-colors ${
                  collapsed ? "size-12 justify-center" : "w-full gap-3 px-4"
                } ${
                  active
                    ? "bg-white text-primary"
                    : "text-white/85 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="size-5 shrink-0" strokeWidth={1.7} />

                {!collapsed && (
                  <span className="min-w-0 flex-1 text-sm font-medium">
                    {item.label}
                  </span>
                )}

                {!collapsed && active && (
                  <ChevronRight className="size-4 shrink-0" />
                )}
              </Link>

              {collapsed && (
                <div className="pointer-events-none absolute left-[calc(100%+12px)] top-1/2 z-50 -translate-y-1/2 translate-x-1 whitespace-nowrap rounded-md bg-[#0D0D0D] px-3 py-2 text-xs font-medium text-white opacity-0 shadow-lg transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100">
                  {item.label}

                  <span className="absolute -left-1 top-1/2 size-2 -translate-y-1/2 rotate-45 bg-[#0D0D0D]" />
                </div>
              )}
            </div>
          );
        })}

        {/* Collapse / Expand sidebar */}
        <div className="group relative mt-auto w-full border-t border-white/15 pt-4">
          <button
            type="button"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={`flex min-h-12 w-full items-center rounded-xl text-white/85 transition-colors hover:bg-white/10 hover:text-white ${
              collapsed ? "size-12 justify-center" : "gap-3 px-4"
            }`}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-5 shrink-0" strokeWidth={1.7} />
            ) : (
              <PanelLeftClose className="size-5 shrink-0" strokeWidth={1.7} />
            )}

            {!collapsed && (
              <span className="text-sm font-medium">Collapse sidebar</span>
            )}
          </button>

          {collapsed && (
            <div className="pointer-events-none absolute left-[calc(100%+12px)] top-1/2 z-50 -translate-y-1/2 translate-x-1 whitespace-nowrap rounded-md bg-[#0D0D0D] px-3 py-2 text-xs font-medium text-white opacity-0 shadow-lg transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100">
              Expand sidebar
              <span className="absolute -left-1 top-1/2 size-2 -translate-y-1/2 rotate-45 bg-[#0D0D0D]" />
            </div>
          )}
        </div>
      </nav>
    </aside>
  );
}

export default Sidebar;
