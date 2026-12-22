"use client";

import { Suspense, type ComponentType } from "react";

import ContentTabs from "@/src/components/shared/content-tabs";
import AttendanceListsClient from "../../../app/(dashboard)/attendance/lists/client";
import AttendanceSessionsSkeleton from "../../../app/(dashboard)/attendance/sessions/skeleton";

interface AttendanceProps {
  SessionsComponent: ComponentType;
}

export default function Attendance({ SessionsComponent }: AttendanceProps) {
  return (
    <div className="space-y-6 pb-4 pt-1">
      <ContentTabs
        defaultValue="sessions"
        tabs={[
          {
            value: "sessions",
            label: "Sessions",
            content: (
              <Suspense fallback={<AttendanceSessionsSkeleton />}>
                <SessionsComponent />
              </Suspense>
            )
          },
          {
            value: "lists",
            label: "Lists",
            content: <AttendanceListsClient />
          }
        ]}
      />
    </div>
  );
}
