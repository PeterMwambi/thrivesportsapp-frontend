import { isAxiosError } from "axios";

import api from "@/src/lib/api";

import type { FieldOption, SubmitResults } from "@/src/types/form";

import type { AttendanceStudentFormInput } from "./schema";

// --------------------------------------------------
// Interfaces
// --------------------------------------------------

export interface AttendanceStudentList {
  id: number;
  name: string;
  term?: {
    id: number;
    name: string;
    year: number;
  } | null;
  group?: {
    id: number;
    name: string;
    school?: {
      id: number;
      name: string;
    } | null;
  } | null;
}

export interface AttendanceStudent {
  id: number;
  attendance_list_id: number;
  recorded_by: number;
  date: string;
  students: AttendanceStudentSnapshot;
  attendance_list?: AttendanceStudentList | null;
  recorder?: {
    id: number;
    name: string;
  } | null;
  session_plan?: {
    id: number;
    topic: string;
    category?: string | null;
    start_time?: string | null;
    end_time?: string | null;
    duration_minutes?: number | null;
    location?: string | null;
  } | null;
  created_at: string;
  updated_at: string;
}

export interface AttendanceStudentPagination {
  data: AttendanceStudent[];
  links: {
    first: string | null;
    last: string | null;
    prev: string | null;
    next: string | null;
  };
  meta: {
    current_page: number;
    from: number | null;
    last_page: number;
    path: string;
    per_page: number;
    to: number | null;
    total: number;
  };
}

export interface AttendanceStudentQuery {
  page?: number;
  per_page?: number;
  search?: string;
  sort?: string;
  attendance_list_id?: number;
  date?: string;
}

export interface AttendanceStudentSnapshotItem {
  id: number;
  name: string;
}

export interface AttendanceStudentSnapshot {
  present: AttendanceStudentSnapshotItem[];
  absent: AttendanceStudentSnapshotItem[];
}

interface AttendanceListOption {
  id: number;
  name: string;
  term?: {
    id: number;
    name: string;
    year: number;
  } | null;
  group?: {
    id: number;
    name: string;
    school?: {
      id: number;
      name: string;
    } | null;
  } | null;
}

interface StudentOption {
  id: number;
  first_name: string;
  last_name: string;
}

// --------------------------------------------------
// API helpers
// --------------------------------------------------

interface ApiResponse<T> {
  data: T;
  message?: string;
}

function unwrap<T>(response: ApiResponse<T>): T {
  return response.data;
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    const errors = error.response?.data?.errors;

    if (errors && typeof errors === "object") {
      const firstError = Object.values(errors).flat()[0];

      if (typeof firstError === "string") {
        return firstError;
      }
    }

    const message = error.response?.data?.message;

    if (typeof message === "string") {
      return message;
    }
  }

  return error instanceof Error ? error.message : fallback;
}

function getSubmitError(error: unknown, fallback: string): SubmitResults {
  return {
    success: false,
    message: getErrorMessage(error, fallback)
  };
}

// --------------------------------------------------
// Attendance student requests
// --------------------------------------------------

export async function getAttendanceStudentsRequest(
  query: AttendanceStudentQuery = {}
): Promise<AttendanceStudentPagination> {
  const response = await api.get("/api/v1/attendance-students", {
    params: {
      page: query.page,
      per_page: query.per_page ?? 10,
      "filter[search]": query.search,
      "filter[attendance_list_id]": query.attendance_list_id,
      "filter[date]": query.date,
      sort: query.sort ?? "-date"
    }
  });

  return response.data;
}

export async function getAttendanceStudentRequest(
  id: number
): Promise<AttendanceStudent> {
  const response = await api.get<ApiResponse<AttendanceStudent>>(
    `/api/v1/attendance-students/${id}`
  );

  return unwrap(response.data);
}

export function prepareAttendanceStudentData(data: AttendanceStudentFormInput) {
  return {
    attendance_list_id: data.attendance_list_id,
    date: data.date,
    present_student_ids: data.present_student_ids
  };
}

export async function createAttendanceStudentRequest(
  data: AttendanceStudentFormInput
): Promise<SubmitResults> {
  try {
    await api.post(
      "/api/v1/attendance-students",
      prepareAttendanceStudentData(data)
    );

    return {
      success: true,
      message: "Attendance recorded successfully."
    };
  } catch (error) {
    return getSubmitError(error, "Failed to record attendance.");
  }
}

export async function updateAttendanceStudentRequest(
  id: number,
  data: AttendanceStudentFormInput
): Promise<SubmitResults> {
  try {
    await api.put(
      `/api/v1/attendance-students/${id}`,
      prepareAttendanceStudentData(data)
    );

    return {
      success: true,
      message: "Attendance updated successfully."
    };
  } catch (error) {
    return getSubmitError(error, "Failed to update attendance.");
  }
}

export async function deleteAttendanceStudentRequest(
  id: number
): Promise<SubmitResults> {
  try {
    await api.delete(`/api/v1/attendance-students/${id}`);

    return {
      success: true,
      message: "Attendance deleted successfully."
    };
  } catch (error) {
    return getSubmitError(error, "Failed to delete attendance.");
  }
}

export async function exportAttendanceStudentRequest(
  id: number
): Promise<Blob> {
  const response = await api.get(`/api/v1/attendance-students/${id}/export`, {
    responseType: "blob"
  });

  return response.data;
}

// --------------------------------------------------
// Attendance list options
// --------------------------------------------------

export async function loadAttendanceStudentLists(
  search = ""
): Promise<FieldOption[]> {
  const response = await api.get("/api/v1/attendance-lists", {
    params: {
      per_page: 100,
      "filter[search]": search,
      sort: "name"
    }
  });

  const lists: AttendanceListOption[] = response.data.data ?? [];

  return lists.map((list) => ({
    label: list.name,
    value: list.id,
    description: [
      list.group?.school?.name,
      list.group?.name,
      list.term ? `${list.term.name}, ${list.term.year}` : undefined
    ]
      .filter(Boolean)
      .join(" · ")
  }));
}

// --------------------------------------------------
// Student options
// --------------------------------------------------

export async function loadAttendanceStudents(
  search = "",
  attendanceListId?: number
): Promise<FieldOption[]> {
  if (!attendanceListId) {
    return [];
  }

  const listResponse = await api.get<ApiResponse<AttendanceStudentList>>(
    `/api/v1/attendance-lists/${attendanceListId}`
  );

  const attendanceList = unwrap(listResponse.data);
  const groupId = attendanceList.group?.id;

  if (!groupId) {
    return [];
  }

  const response = await api.get<StudentOption[]>("/api/v1/students/options", {
    params: {
      group_id: groupId
    }
  });

  return response.data
    .filter((student) =>
      `${student.first_name} ${student.last_name}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    .map((student) => ({
      label: `${student.first_name} ${student.last_name}`,
      value: student.id
    }));
}
