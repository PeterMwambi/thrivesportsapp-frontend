"use client";

import { Suspense } from "react";

import AttendanceLists from "./index";
import AttendanceListsSkeleton from "./skeleton";

export default function AttendanceListsClient() {
  return (
    <Suspense fallback={<AttendanceListsSkeleton />}>
      <AttendanceLists />
    </Suspense>
  );
}
