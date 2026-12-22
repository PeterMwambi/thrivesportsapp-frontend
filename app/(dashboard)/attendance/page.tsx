import Attendance from "./index";
import AttendanceSessions from "@/app/(dashboard)/attendance/sessions";

export const instant = false;

export default function AttendancePage() {
  return <Attendance SessionsComponent={AttendanceSessions} />;
}
