"use client";

import { useQuery } from "@tanstack/react-query";
import { GraduationCap, School, Users, UsersRound } from "lucide-react";

import { useAuthUser } from "@/src/components/auth/shield";
import ResourceViewLinkCard from "@/src/components/resource-view/link-card";

import {
  getAdministratorDashboardRequest,
  getCoachDashboardRequest
} from "./requests";

import { AttendanceOverview } from "./components/attendance-overview";
import { RecentActivity } from "./components/recent-activity";
import DashboardSkeleton from "./skeleton";

/* -------------------------------------------------------------------------- */
/* ERROR STATE                                                                */
/* -------------------------------------------------------------------------- */

function DashboardError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="px-4">
      <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-border bg-light px-5 text-center">
        <p className="text-sm font-medium text-foreground">
          Unable to load dashboard
        </p>

        <p className="text-xs text-muted-foreground">
          Something went wrong while retrieving dashboard information.
        </p>

        <button
          type="button"
          onClick={onRetry}
          className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-background"
        >
          Try again
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* DASHBOARD HEADER                                                           */
/* -------------------------------------------------------------------------- */

function DashboardHeader() {
  const user = useAuthUser();
  const firstName = user?.name.trim().split(/\s+/)[0] ?? "";

  if (!user) {
    return <DashboardSkeleton />;
  }
  return (
    <div className="flex items-center justify-between gap-3">
      <h1 className="text-xl font-semibold text-foreground">Dashboard</h1>

      <p className="text-sm text-muted-foreground">Welcome, {firstName}</p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* ADMINISTRATOR DASHBOARD                                                    */
/* -------------------------------------------------------------------------- */

function AdministratorDashboard() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["dashboard", "administrator"],
    queryFn: getAdministratorDashboardRequest
  });

  if (isLoading) {
    return <DashboardSkeleton role="administrator" />;
  }

  if (isError || !data) {
    return <DashboardError onRetry={() => refetch()} />;
  }

  const { statistics, recent_attendance, recent_session_plans } = data;

  const summaryCards = [
    {
      label: "Schools",
      value: statistics.schools_count,
      href: "/schools",
      icon: <School className="size-5" />
    },
    {
      label: "Students",
      value: statistics.students_count,
      href: "/students",
      icon: <GraduationCap className="size-5" />
    },
    {
      label: "Coaches",
      value: statistics.coaches_count,
      href: "/coaches",
      icon: <Users className="size-5" />
    },
    {
      label: "Groups",
      value: statistics.groups_count,
      href: "/groups",
      icon: <UsersRound className="size-5" />
    }
  ];

  return (
    <div className="space-y-6 px-4 pb-5">
      <DashboardHeader />

      <section
        aria-label="Platform statistics"
        className="grid grid-cols-2 gap-3 xl:grid-cols-4"
      >
        {summaryCards.map((card) => (
          <ResourceViewLinkCard
            key={card.label}
            href={card.href}
            title={card.label}
            subtitle={card.value.toLocaleString()}
            icon={card.icon}
          />
        ))}
      </section>

      <AttendanceOverview attendance={statistics.attendance} />

      <RecentActivity
        attendance={recent_attendance}
        sessionPlans={recent_session_plans}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* COACH DASHBOARD                                                            */
/* -------------------------------------------------------------------------- */

function CoachDashboard() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["dashboard", "coach"],
    queryFn: getCoachDashboardRequest
  });

  if (isLoading) {
    return <DashboardSkeleton role="coach" />;
  }

  if (isError || !data) {
    return <DashboardError onRetry={() => refetch()} />;
  }

  const { statistics, recent_attendance, recent_session_plans } = data;
  const summaryCards = [
    {
      label: "Schools",
      value: statistics.schools_count,
      href: "/schools",
      icon: <School className="size-5" />
    },
    {
      label: "Students",
      value: statistics.students_count,
      href: "/students",
      icon: <GraduationCap className="size-5" />
    },
    {
      label: "Groups",
      value: statistics.groups_count,
      href: "/groups",
      icon: <UsersRound className="size-5" />
    }
  ];

  return (
    <div className="space-y-6 px-4 pb-5">
      <DashboardHeader />

      <section
        aria-label="Assigned statistics"
        className="grid grid-cols-2 gap-3 xl:grid-cols-3"
      >
        {summaryCards.map((card) => (
          <ResourceViewLinkCard
            key={card.label}
            href={card.href}
            title={card.label}
            subtitle={card.value.toLocaleString()}
            icon={card.icon}
          />
        ))}
      </section>

      <AttendanceOverview attendance={statistics.attendance} />

      <RecentActivity
        attendance={recent_attendance}
        sessionPlans={recent_session_plans}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* DASHBOARD                                                                  */
/* -------------------------------------------------------------------------- */

export default function Dashboard() {
  const user = useAuthUser();

  if (!user) return <DashboardSkeleton />;

  return user.role === "coach" ? (
    <CoachDashboard />
  ) : (
    <AdministratorDashboard />
  );
}
