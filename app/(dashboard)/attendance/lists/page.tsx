import { Suspense } from "react";

import AttendanceLists from "./index";
import AttendanceListsSkeleton from "./skeleton";

export const instant = false;

export default function AttendanceListsPage() {
  return (
    <Suspense fallback={<AttendanceListsSkeleton />}>
      <AttendanceLists />
    </Suspense>
  );
}
