import { CheckCircle2, Users, XCircle } from "lucide-react";

import ViewSection from "@/src/components/resource-view/section";
import ResourceViewSummaryCard from "@/src/components/resource-view/summary-card";

import type { AttendanceStatistics } from "../requests";

interface AttendanceOverviewProps {
  attendance: AttendanceStatistics;
}

export function AttendanceOverview({ attendance }: AttendanceOverviewProps) {
  const { present, absent, total, percentage } = attendance;

  return (
    <ViewSection
      title={
        <>
          <Users className="size-4 text-primary" />
          Attendance Overview
        </>
      }
      className="bg-light p-4 border border-border rounded-xl"
    >
      <div className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-3xl font-semibold tracking-tight text-foreground">
              {percentage.toFixed(1)}%
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Attendance rate
            </p>
          </div>

          <p className="text-xs text-muted-foreground">
            {total.toLocaleString()} recorded
          </p>
        </div>

        <div
          className="h-2 overflow-hidden rounded-full bg-destructive/15"
          role="progressbar"
          aria-label="Overall attendance percentage"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{
              width: `${Math.min(Math.max(percentage, 0), 100)}%`
            }}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <ResourceViewSummaryCard
            label="Present"
            value={present.toLocaleString()}
            icon={<CheckCircle2 className="size-5" />}
          />

          <ResourceViewSummaryCard
            label="Absent"
            value={absent.toLocaleString()}
            icon={<XCircle className="size-5" />}
            iconClassName="bg-destructive/10 text-destructive"
          />
        </div>
      </div>
    </ViewSection>
  );
}
