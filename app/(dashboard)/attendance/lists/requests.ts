import { isAxiosError } from "axios";

import api from "@/src/lib/api";

import type { FieldOption, SubmitResults } from "@/src/types/form";

import type { AttendanceListFormInput } from "./schema";

/* -------------------------------------------------------------------------- */
/* TYPES                                                                      */
/* -------------------------------------------------------------------------- */

export interface AttendanceListTerm {
  id: number;
  name: string;
  year: number;
  start_date: string;
  end_date: string;
  status: "upcoming" | "active" | "completed";
}

export interface AttendanceListSchool {
  id: number;
  name: string;
}

export interface AttendanceListGroup {
  id: number;
  name: string;
  school?: AttendanceListSchool | null;
}

export interface AttendanceListCreator {
  id: number;
  name: string;
}

export interface AttendanceStudentSnapshot {
  present: string[];
  absent: string[];
}

export interface AttendanceStudentRecord {
  id: number;
  date: string;
  students: AttendanceStudentSnapshot;
  created_at: string;
}

export interface AttendanceList extends Omit<
  AttendanceListFormInput,
  "school_id"
> {
  id: number;
  school_id?: number;
  created_by: number;
  term: AttendanceListTerm | null;
  group: AttendanceListGroup | null;
  creator?: AttendanceListCreator;
  attendance_students_count?: number;
  created_at: string;
  updated_at: string;
}

export interface AttendanceListDetail extends AttendanceList {
  attendance_students: AttendanceStudentRecord[];
}

export interface AttendanceListPagination {
  data: AttendanceList[];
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
    links: Array<{
      url: string | null;
      label: string;
      page?: number | null;
      active: boolean;
    }>;
    path: string;
    per_page: number;
    to: number | null;
    total: number;
  };
}

export interface AttendanceListQuery {
  page?: number;
  per_page?: number;
  search?: string;
  sort?: string;
  term_id?: number;
  group_id?: number;
}

interface ApiResponse<T> {
  data: T;
  message?: string;
}

interface TermOptionsResponse {
  data?: AttendanceListTerm[];
}

interface GroupOptionsResponse {
  groups?: Array<{
    id: number;
    name: string;
    school?: AttendanceListSchool | null;
  }>;
  data?: Array<{
    id: number;
    name: string;
    school?: AttendanceListSchool | null;
  }>;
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
/* ATTENDANCE LIST REQUESTS                                                   */
/* -------------------------------------------------------------------------- */

const ATTENDANCE_LISTS_ENDPOINT = "/api/v1/attendance-lists";

/**
 * Retrieve paginated attendance lists.
 */
export async function getAttendanceListsRequest(
  query: AttendanceListQuery = {}
): Promise<AttendanceListPagination> {
  const response = await api.get<AttendanceListPagination>(
    ATTENDANCE_LISTS_ENDPOINT,
    {
      params: {
        page: query.page ?? 1,
        per_page: query.per_page ?? 10,
        ...(query.search?.trim()
          ? { "filter[search]": query.search.trim() }
          : {}),
        ...(query.term_id ? { "filter[term_id]": query.term_id } : {}),
        ...(query.group_id ? { "filter[group_id]": query.group_id } : {}),
        ...(query.sort ? { sort: query.sort } : {})
      }
    }
  );

  return response.data;
}

/**
 * Retrieve one attendance list with its attendance records.
 */
export async function getAttendanceListRequest(
  id: number
): Promise<AttendanceListDetail> {
  const response = await api.get(`${ATTENDANCE_LISTS_ENDPOINT}/${id}`);

  return unwrap<AttendanceListDetail>(response.data);
}

/**
 * Prepare attendance list data for submission.
 * school_id is frontend-only and is not submitted to the API.
 */
function prepareAttendanceListData(data: AttendanceListFormInput) {
  return {
    term_id: data.term_id,
    group_id: data.group_id,
    name: data.name.trim(),
    description: data.description.trim() || null
  };
}

/**
 * Create an attendance list.
 */
export async function createAttendanceListRequest(
  data: AttendanceListFormInput
): Promise<SubmitResults> {
  try {
    const response = await api.post(
      ATTENDANCE_LISTS_ENDPOINT,
      prepareAttendanceListData(data)
    );

    return {
      success: true,
      message: response.data?.message || "Attendance list created successfully."
    };
  } catch (error) {
    return getSubmitError(error);
  }
}

/**
 * Update an attendance list.
 */
export async function updateAttendanceListRequest(
  id: number,
  data: AttendanceListFormInput
): Promise<SubmitResults> {
  try {
    const response = await api.put(
      `${ATTENDANCE_LISTS_ENDPOINT}/${id}`,
      prepareAttendanceListData(data)
    );

    return {
      success: true,
      message: response.data?.message || "Attendance list updated successfully."
    };
  } catch (error) {
    return getSubmitError(error);
  }
}

/**
 * Delete an attendance list.
 */
export async function deleteAttendanceListRequest(
  id: number
): Promise<SubmitResults> {
  try {
    const response = await api.delete(`${ATTENDANCE_LISTS_ENDPOINT}/${id}`);

    return {
      success: true,
      message: response.data?.message || "Attendance list deleted successfully."
    };
  } catch (error) {
    return getSubmitError(error);
  }
}

/* -------------------------------------------------------------------------- */
/* ATTENDANCE LIST SELECT OPTIONS                                             */
/* -------------------------------------------------------------------------- */

const TERMS_ENDPOINT = "/api/v1/terms";
const GROUPS_OPTIONS_ENDPOINT = "/api/v1/groups/options";

/**
 * Retrieve terms for the attendance list form.
 */
async function getAttendanceListTerms(): Promise<AttendanceListTerm[]> {
  const response = await api.get<TermOptionsResponse>(TERMS_ENDPOINT, {
    params: {
      per_page: 100,
      sort: "-year"
    }
  });

  return response.data.data ?? [];
}

/**
 * Load searchable terms.
 */
export async function loadAttendanceListTerms(
  search: string
): Promise<FieldOption[]> {
  const terms = await getAttendanceListTerms();
  const searchTerm = search.trim().toLowerCase();

  return terms
    .filter((term) =>
      `${term.name} ${term.year}`.toLowerCase().includes(searchTerm)
    )
    .map((term) => ({
      label: `${term.name} ${term.year}`,
      value: term.id
    }));
}

/**
 * Retrieve groups for the attendance list form.
 */
async function getAttendanceListGroups(
  schoolId: number
): Promise<NonNullable<GroupOptionsResponse["groups"]>> {
  const response = await api.get<GroupOptionsResponse>(
    GROUPS_OPTIONS_ENDPOINT,
    {
      params: {
        "filter[school_id]": schoolId
      }
    }
  );

  return response.data.groups ?? response.data.data ?? [];
}

/**
 * Load searchable groups filtered by school.
 */
export async function loadAttendanceListGroups(
  search: string,
  schoolId: number
): Promise<FieldOption[]> {
  if (!schoolId || schoolId <= 0) {
    return [];
  }

  const groups = await getAttendanceListGroups(schoolId);
  const searchTerm = search.trim().toLowerCase();

  return groups
    .filter((group) => {
      const groupName = group.name.toLowerCase();
      const schoolName = group.school?.name?.toLowerCase() ?? "";

      return groupName.includes(searchTerm) || schoolName.includes(searchTerm);
    })
    .map((group) => ({
      label: group.name,
      value: group.id
    }));
}
