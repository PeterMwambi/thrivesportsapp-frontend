import api from "@/src/lib/api";

/* -------------------------------------------------------------------------- */
/* TYPES                                                                      */
/* -------------------------------------------------------------------------- */

export interface AttendanceStatistics {
  present: number;
  absent: number;
  total: number;
  percentage: number;
}

export interface AdministratorDashboardStatistics {
  schools_count: number;
  students_count: number;
  coaches_count: number;
  groups_count: number;
  attendance: AttendanceStatistics;
}

export interface CoachDashboardStatistics {
  schools_count: number;
  students_count: number;
  groups_count: number;
  attendance: AttendanceStatistics;
}

export interface RecentAttendance {
  id: number;
  date: string;
  present_count: number;
  absent_count: number;
  group: {
    id: number;
    name: string;
  } | null;
  school: {
    id: number;
    name: string;
  } | null;
  recorded_by: string | null;
}

export interface RecentSessionPlan {
  id: number;
  topic: string;
  category: string;
  session_date: string | null;
  start_time: string | null;
  end_time: string | null;
  coach: {
    id: number;
    name: string;
  } | null;
  group: {
    id: number;
    name: string;
  } | null;
  school: {
    id: number;
    name: string;
  } | null;
}

export interface AdministratorDashboard {
  statistics: AdministratorDashboardStatistics;
  recent_attendance: RecentAttendance[];
  recent_session_plans: RecentSessionPlan[];
}

export interface CoachDashboard {
  statistics: CoachDashboardStatistics;
  recent_attendance: RecentAttendance[];
  recent_session_plans: RecentSessionPlan[];
}

interface ApiResponse<T> {
  data: T;
  message?: string;
}

/* -------------------------------------------------------------------------- */
/* DASHBOARD REQUESTS                                                         */
/* -------------------------------------------------------------------------- */

export async function getAdministratorDashboardRequest(): Promise<AdministratorDashboard> {
  const response =
    await api.get<ApiResponse<AdministratorDashboard>>("/api/v1/dashboard");

  return (
    response.data.data ?? (response.data as unknown as AdministratorDashboard)
  );
}

export async function getCoachDashboardRequest(): Promise<CoachDashboard> {
  const response = await api.get<ApiResponse<CoachDashboard>>(
    "/api/v1/dashboard/coach"
  );

  return response.data.data ?? (response.data as unknown as CoachDashboard);
}
