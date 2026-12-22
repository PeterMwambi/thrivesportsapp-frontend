"use client";

import { useMemo } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  XCircle
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import {
  ResourceViewLayout,
  ResourceViewStatus,
  ResourceViewSection,
  ResourceViewSummaryCard
} from "@/src/components/resource-view";
import { useAuthUser } from "@/src/components/auth/shield";
import { getAttendanceListRequest } from "../../../../../app/(dashboard)/attendance/lists/requests";
import { ResourceCard } from "@/src/components/resource-list/card";
import AttendanceListViewSkeleton from "./skeleton";

interface AttendanceListViewProps {
  attendanceListId: string;
}

interface AttendanceDay {
  id: number;
  date: string;
  present: number;
  absent: number;
}

interface AttendanceWeek {
  number: number;
  startDate: string;
  endDate: string;
  records: AttendanceDay[];
}

function parseDate(value: string): Date {
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);

  return new Date(year, month - 1, day);
}

function dateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(value: string): string {
  return parseDate(value).toLocaleDateString("en-KE", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function formatShortDate(value: string): string {
  return parseDate(value).toLocaleDateString("en-KE", {
    day: "2-digit",
    month: "short"
  });
}

function getDateDifference(start: string, end: string): number {
  const startDate = parseDate(start);
  const endDate = parseDate(end);

  const startUTC = Date.UTC(
    startDate.getFullYear(),
    startDate.getMonth(),
    startDate.getDate()
  );

  const endUTC = Date.UTC(
    endDate.getFullYear(),
    endDate.getMonth(),
    endDate.getDate()
  );

  return Math.floor((endUTC - startUTC) / 86400000);
}

export default function AttendanceListView({
  attendanceListId
}: AttendanceListViewProps) {
  const id = Number(attendanceListId);
  const isValidId = Number.isInteger(id) && id > 0;
  const user = useAuthUser();
  const isCoach = user?.role === "coach";

  const basePath = "/attendance";

  const {
    data: attendanceList,
    isPending,
    isError,
    refetch
  } = useQuery({
    queryKey: ["attendance-lists", "detail", isCoach ? "coach" : "admin", id],
    queryFn: () => getAttendanceListRequest(id),
    enabled: isValidId
  });

  const weeklyReports = useMemo<AttendanceWeek[]>(() => {
    if (!attendanceList?.term?.start_date || !attendanceList.term.end_date) {
      return [];
    }

    const startDate = attendanceList.term.start_date;
    const endDate = attendanceList.term.end_date;

    const totalDays = getDateDifference(startDate, endDate);

    if (totalDays < 0) return [];

    const totalWeeks = Math.floor(totalDays / 7) + 1;

    const weeks: AttendanceWeek[] = Array.from(
      { length: totalWeeks },
      (_, index) => {
        const weekStart = parseDate(startDate);
        weekStart.setDate(weekStart.getDate() + index * 7);

        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);

        const termEnd = parseDate(endDate);

        if (weekEnd > termEnd) {
          weekEnd.setTime(termEnd.getTime());
        }

        return {
          number: index + 1,
          startDate: dateKey(weekStart),
          endDate: dateKey(weekEnd),
          records: []
        };
      }
    );

    attendanceList.attendance_students?.forEach((record) => {
      if (!record.date) return;

      const daysFromStart = getDateDifference(startDate, record.date);

      if (daysFromStart < 0 || daysFromStart > totalDays) return;

      const weekIndex = Math.floor(daysFromStart / 7);
      const week = weeks[weekIndex];

      if (!week) return;

      week.records.push({
        id: record.id,
        date: record.date,
        present: record.students?.present?.length ?? 0,
        absent: record.students?.absent?.length ?? 0
      });
    });

    weeks.forEach((week) => {
      week.records.sort((a, b) => a.date.localeCompare(b.date));
    });

    return weeks.reverse();
  }, [attendanceList]);

  if (!isValidId) {
    return <ResourceViewStatus status="invalid" resource="attendance list" />;
  }

  if (isPending) {
    return <AttendanceListViewSkeleton />;
  }

  if (isError || !attendanceList) {
    return (
      <ResourceViewStatus
        status="error"
        resource="attendance list"
        onRetry={() => refetch()}
      />
    );
  }

  const totalWeeks = weeklyReports.length;

  const totalPresent =
    attendanceList.attendance_students?.reduce(
      (total, record) => total + (record.students?.present?.length ?? 0),
      0
    ) ?? 0;

  const totalAbsent =
    attendanceList.attendance_students?.reduce(
      (total, record) => total + (record.students?.absent?.length ?? 0),
      0
    ) ?? 0;

  return (
    <ResourceViewLayout
      title={attendanceList.name}
      subtitle={[attendanceList.group?.school?.name, attendanceList.group?.name]
        .filter(Boolean)
        .join(" · ")}
      backHref={basePath}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <ResourceViewSummaryCard
          label="Term"
          value={`${attendanceList.term?.name ?? "—"} ${attendanceList.term?.year ?? ""}`}
          icon={<CalendarDays className="size-5" />}
        />

        <ResourceViewSummaryCard
          label="Weeks"
          value={totalWeeks}
          icon={<ClipboardList className="size-5" />}
        />

        <ResourceViewSummaryCard
          label="Present"
          value={totalPresent}
          icon={<CheckCircle2 className="size-5" />}
        />

        <ResourceViewSummaryCard
          label="Absent"
          value={totalAbsent}
          icon={<XCircle className="size-5" />}
        />
      </div>

      <ResourceViewSection title="Weekly Attendance Reports">
        <div className="space-y-6">
          {weeklyReports.map((week) => (
            <div key={week.number} className="space-y-4">
              <div className="flex lg:flex-row flex-col flex-wrap lg:items-center justify-between gap-2 border-b border-border pb-3">
                <h3 className="text-sm font-semibold text-foreground">
                  Week {week.number}
                </h3>

                <span className="text-xs text-muted-foreground">
                  {formatShortDate(week.startDate)} – {formatDate(week.endDate)}
                </span>
              </div>

              {week.records.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border bg-light/30 px-4 py-6 text-center text-sm text-muted-foreground">
                  No attendance recorded.
                </p>
              ) : (
                <div className="space-y-4">
                  {week.records.map((record) => (
                    <ResourceCard
                      key={record.id}
                      item={record}
                      title={formatDate(record.date)}
                      href={`${basePath}/sessions/${record.id}`}
                      icon={<CalendarDays className="size-4" />}
                    >
                      <div className="mt-4 grid w-full grid-cols-2 gap-3">
                        <ResourceViewSummaryCard
                          label="Present"
                          value={record.present}
                          icon={<CheckCircle2 className="size-5" />}
                        />

                        <ResourceViewSummaryCard
                          label="Absent"
                          value={record.absent}
                          icon={<XCircle className="size-5" />}
                          iconClassName="bg-destructive/10 text-destructive"
                        />
                      </div>
                    </ResourceCard>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </ResourceViewSection>
    </ResourceViewLayout>
  );
}
