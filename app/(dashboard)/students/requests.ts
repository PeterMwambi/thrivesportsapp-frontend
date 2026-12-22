import { isAxiosError } from "axios";

import api from "@/src/lib/api";

import type { FieldOption, SubmitResults } from "@/src/types/form";

import type { StudentFormInput } from "./schema";

/* -------------------------------------------------------------------------- */
/* TYPES                                                                      */
/* -------------------------------------------------------------------------- */

export interface StudentSchool {
  id: number;
  name: string;
}

export interface StudentGroup {
  id: number | null;
  name: string | null;
}

export interface Student {
  id: number;
  first_name: string;
  last_name: string;
  gender: string | null;
  grade: string | null;
  date_of_birth: string | null;
  school: StudentSchool;
  group: StudentGroup;
  date_created: string;
  last_updated: string;
}

export interface StudentPagination {
  current_page: number;
  data: Student[];
  first_page_url: string | null;
  from: number | null;
  last_page: number;
  last_page_url: string | null;
  links: Array<{
    url: string | null;
    label: string;
    active: boolean;
  }>;
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number | null;
  total: number;
}

export interface StudentQuery {
  page?: number;
  per_page?: number;
  search?: string;
  sort?: string;
  school_id?: number;
  group_id?: number;
  gender?: string;
  grade?: string;
}

export interface StudentAttendanceRecord {
  id: number;
  attendance_list_id: number;
  date: string;
  students: {
    present: Array<{ id: number; name: string } | string>;
    absent: Array<{ id: number; name: string } | string>;
  };
  attendance_list?: {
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
  } | null;
  session_plan?: {
    id: number;
    topic: string;
    objective?: string | null;
    session_date?: string;
  } | null;
}

export interface StudentAttendanceQuery {
  page?: number;
  per_page?: number;
  sort?: string;
}

export interface StudentAttendancePagination {
  current_page: number;
  data: StudentAttendanceRecord[];
  last_page: number;
  per_page: number;
  total: number;
}

interface ApiResponse<T> {
  data: T;
  message?: string;
}

/* -------------------------------------------------------------------------- */
/* HELPERS                                                                    */
/* -------------------------------------------------------------------------- */

function unwrap<T>(response: unknown): T {
  const body = response as ApiResponse<T>;

  return body?.data ?? (response as T);
}

function getErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const response = error.response?.data;

    if (response?.errors) {
      const firstError = Object.values(
        response.errors as Record<string, string[]>
      )[0];

      if (firstError?.length) {
        return firstError[0];
      }
    }

    if (response?.message) {
      return response.message;
    }
  }

  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function getSubmitError(error: unknown): SubmitResults {
  return {
    success: false,
    message: getErrorMessage(error)
  };
}

/* -------------------------------------------------------------------------- */
/* STUDENT REQUESTS                                                           */
/* -------------------------------------------------------------------------- */

const STUDENTS_ENDPOINT = "/api/v1/students";

/**
 * Retrieve paginated students.
 */
export async function getStudentsRequest(
  query: StudentQuery = {}
): Promise<StudentPagination> {
  const response = await api.get<StudentPagination>(STUDENTS_ENDPOINT, {
    params: {
      page: query.page ?? 1,
      per_page: query.per_page ?? 10,
      ...(query.search?.trim()
        ? { "filter[search]": query.search.trim() }
        : {}),
      ...(query.school_id ? { "filter[school_id]": query.school_id } : {}),
      ...(query.group_id ? { "filter[group_id]": query.group_id } : {}),
      ...(query.gender ? { "filter[gender]": query.gender } : {}),
      ...(query.grade ? { "filter[grade]": query.grade } : {}),
      ...(query.sort ? { sort: query.sort } : {})
    }
  });

  return response.data;
}

/**
 * Retrieve one student.
 */
export async function getStudentRequest(id: number): Promise<Student> {
  const response = await api.get(`${STUDENTS_ENDPOINT}/${id}`);

  return unwrap<Student>(response.data);
}

/**
 * Create a student.
 */
export async function createStudentRequest(
  data: StudentFormInput
): Promise<SubmitResults> {
  try {
    const response = await api.post(STUDENTS_ENDPOINT, {
      ...data,
      first_name: data.first_name.trim(),
      last_name: data.last_name.trim(),
      gender: data.gender || null,
      grade: data.grade?.trim() || null,
      date_of_birth: data.date_of_birth || null
    });

    return {
      success: true,
      message: response.data?.message || "Student created successfully."
    };
  } catch (error) {
    return getSubmitError(error);
  }
}

/**
 * Update a student.
 */
export async function updateStudentRequest(
  id: number,
  data: StudentFormInput
): Promise<SubmitResults> {
  try {
    const response = await api.put(`${STUDENTS_ENDPOINT}/${id}`, {
      ...data,
      first_name: data.first_name.trim(),
      last_name: data.last_name.trim(),
      gender: data.gender || null,
      grade: data.grade?.trim() || null,
      date_of_birth: data.date_of_birth || null
    });

    return {
      success: true,
      message: response.data?.message || "Student updated successfully."
    };
  } catch (error) {
    return getSubmitError(error);
  }
}

/**
 * Delete a student.
 */
export async function deleteStudentRequest(id: number): Promise<SubmitResults> {
  try {
    const response = await api.delete(`${STUDENTS_ENDPOINT}/${id}`);

    return {
      success: true,
      message: response.data?.message || "Student deleted successfully."
    };
  } catch (error) {
    return getSubmitError(error);
  }
}

/* -------------------------------------------------------------------------- */
/* SCHOOL SELECT OPTIONS                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Load searchable schools.
 */
export async function loadStudentSchools(
  search: string
): Promise<FieldOption[]> {
  const response = await api.get("/api/v1/schools/options");

  return (
    response.data as Array<{
      id: number;
      name: string;
    }>
  )
    .filter((school) =>
      school.name.toLowerCase().includes(search.trim().toLowerCase())
    )
    .map((school) => ({
      label: school.name,
      value: Number(school.id)
    }));
}

/* -------------------------------------------------------------------------- */
/* GROUP SELECT OPTIONS                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Load groups belonging to the selected school.
 */
export async function loadStudentGroups(
  search: string,
  schoolId: number
): Promise<FieldOption[]> {
  if (!schoolId) return [];

  const response = await api.get("/api/v1/groups", {
    params: {
      "filter[school_id]": schoolId,
      "filter[search]": search.trim() || undefined,
      per_page: 100
    }
  });

  const groups = response.data.data as Array<{
    id: number;
    name: string;
  }>;

  return groups.map((group) => ({
    label: group.name,
    value: Number(group.id)
  }));
}

/**
 * Retrieve attendance history for a student.
 */
export async function getStudentAttendanceRequest(
  studentId: number,
  query: StudentAttendanceQuery = {}
): Promise<StudentAttendancePagination> {
  const response = await api.get("/api/v1/attendance-students", {
    params: {
      "filter[student_id]": studentId,
      page: query.page ?? 1,
      per_page: query.per_page ?? 100,
      sort: query.sort ?? "-date"
    }
  });

  return response.data;
}
