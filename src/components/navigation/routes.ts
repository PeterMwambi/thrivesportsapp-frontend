import {
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  ContactRound,
  LayoutDashboard,
  School,
  Trash,
  UserRound,
  UsersRound
} from "lucide-react";

export const navigationItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Schools", href: "/schools", icon: School },
  { label: "Term", href: "/terms", icon: CalendarDays },
  { label: "Groups", href: "/groups", icon: UsersRound },
  { label: "Coaches", href: "/coaches", icon: ContactRound },
  { label: "Students", href: "/students", icon: UserRound },
  { label: "Session plans", href: "/session-plans", icon: ClipboardList },
  { label: "Attendance", href: "/attendance", icon: ClipboardCheck },
  { label: "Recycle Bin", href: "/recycle-bin", icon: Trash }
];

export const coachHiddenRoutes = ["Coaches", "Term", "Recycle Bin"];

export function getNavigationItems(role: string) {
  if (role === "coach") {
    return navigationItems.filter(
      (item) => !coachHiddenRoutes.includes(item.label)
    );
  }

  return navigationItems;
}
