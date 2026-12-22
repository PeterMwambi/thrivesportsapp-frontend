import { Suspense } from "react";

import AttendanceListView from "./index";
import AttendanceListViewSkeleton from "./skeleton";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export const instant = false;

export default async function Page({ params }: PageProps) {
  const { id } = await params;

  return (
    <Suspense fallback={<AttendanceListViewSkeleton />}>
      <AttendanceListView attendanceListId={id} />
    </Suspense>
  );
}
