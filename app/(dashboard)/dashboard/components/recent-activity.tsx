import Link from "next/link";
import { CalendarDays, ClipboardList, ArrowRight } from "lucide-react";

import { useAuthUser } from "@/src/components/auth/shield";
import ViewSection from "@/src/components/resource-view/section";
import ResourceViewLinkCard from "@/src/components/resource-view/link-card";
import { ResourceEmptyState } from "@/src/components/resource-list/empty-state";

import type { RecentAttendance, RecentSessionPlan } from "../requests";

interface RecentActivityProps {
  attendance: RecentAttendance[];
  sessionPlans: RecentSessionPlan[];
}

function formatDate(date: string | null): string {
  if (!date) return "No date";

  const [year, month, day] = date.slice(0, 10).split("-").map(Number);

  if (!year || !month || !day) return date;

  return new Intl.DateTimeFormat("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(new Date(year, month - 1, day));
}

export function RecentActivity({
  attendance,
  sessionPlans
}: RecentActivityProps) {
  const user = useAuthUser();

  const recentAttendance = attendance.slice(0, 4);
  const recentSessionPlans = sessionPlans.slice(0, 4);

  return (
    <div className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-2">
      {/* Recent Attendance */}
      <ViewSection
        title={
          <div className="flex w-full items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CalendarDays className="size-4 text-primary" />
              Recent Attendance
            </div>

            <Link
              href="/attendance"
              className="flex shrink-0 items-center gap-1 text-xs font-medium text-primary transition-colors hover:text-primary/70"
            >
              See all
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        }
        className="h-full"
      >
        {recentAttendance.length > 0 ? (
          <div className="space-y-3">
            {recentAttendance.map((record) => (
              <ResourceViewLinkCard
                key={record.id}
                href={`/attendance/sessions/${record.id}`}
                title={
                  <div className="flex flex-row items-center justify-between gap-1.5">
                    <p className="font-medium">
                      {record.group?.name ?? "Unknown group"}
                    </p>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <CalendarDays className="size-3" />
                      <p>{formatDate(record.date)}</p>
                    </div>
                  </div>
                }
                subtitle={
                  <div className="mt-3 flex items-center gap-1.5 text-sm">
                    <p>{record.school?.name ?? "Unknown school"}</p>
                    <p className="text-lg">{" · "}</p>
                    <p>Coach {record.recorded_by ?? "Unknown user"}</p>
                  </div>
                }
                className="min-h-25 items-start rounded-2xl border border-border/60 bg-light px-3 py-4 hover:border-primary/40 hover:text-primary"
              />
            ))}
          </div>
        ) : (
          <ResourceEmptyState
            title="No attendance records"
            description="Recent attendance records will appear here."
          />
        )}
      </ViewSection>

      {/* Recent Session Plans */}
      <ViewSection
        title={
          <div className="flex w-full items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ClipboardList className="size-4 text-primary" />
              Recent Session Plans
            </div>

            <Link
              href="/session-plans"
              className="flex shrink-0 items-center gap-1 text-xs font-medium text-primary transition-colors hover:text-primary/70"
            >
              See all
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        }
        className="h-full"
      >
        {recentSessionPlans.length > 0 ? (
          <div className="space-y-3">
            {recentSessionPlans.map((plan) => {
              const isCurrentCoach =
                !!user?.coach?.id && plan.coach?.id === user.coach.id;

              return (
                <ResourceViewLinkCard
                  key={plan.id}
                  href={`/session-plans/${plan.id}`}
                  title={
                    <div className="flex flex-row items-center justify-between gap-1.5">
                      <p className="font-medium">{plan.topic ?? "--"}</p>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <CalendarDays className="size-3" />
                        <p>{formatDate(plan.session_date)}</p>
                      </div>
                    </div>
                  }
                  subtitle={
                    <div className="mt-3 flex flex-col gap-1.5 text-sm">
                      <p>
                        By:{" "}
                        {isCurrentCoach
                          ? "You"
                          : `Coach ${plan.coach?.name ?? "Unassigned coach"}`}
                      </p>
                    </div>
                  }
                  className="min-h-25 items-start rounded-2xl border border-border/60 bg-light px-3 py-4 hover:border-primary/40 hover:text-primary"
                />
              );
            })}
          </div>
        ) : (
          <ResourceEmptyState
            title="No session plans"
            description="Recently created session plans will appear here."
          />
        )}
      </ViewSection>
    </div>
  );
}
