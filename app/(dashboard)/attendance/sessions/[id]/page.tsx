import AttendanceStudentView from "@/app/(dashboard)/attendance/sessions/[id]";

interface PageProps {
  params: Promise<{ id: string }>;
}

export const instant = false;

export default async function AttendanceStudentPage({ params }: PageProps) {
  const { id } = await params;

  return <AttendanceStudentView attendanceStudentId={id} />;
}
