import { isAxiosError } from "axios";

import api from "@/src/lib/api";

import type { FieldOption, SubmitResults } from "@/src/types/form";

import type { GroupFormInput } from "./schema";

/* -------------------------------------------------------------------------- */
/* TYPES                                                                      */
/* -------------------------------------------------------------------------- */

export interface GroupSchool {
  id: number;
  name: string;
}

export interface GroupCoach {
  id: number;
  firstname: string;
  lastname: string;
  email: string;
  phone_number: string;
  gender: string;
}

export interface GroupStudent {
  id: number;
  first_name: string;
  last_name: string;
  gender: "Male" | "Female" | null;
  date_of_birth: string | null;
}

export interface GroupDetail extends Group {
  students: GroupStudent[];
}

export interface Group {
  id: number;
  name: string;
  description: string | null;
  school: GroupSchool;
  coaches: GroupCoach[];
  students_count: number;
  date_created: string;
  last_updated: string;
}

export interface GroupPagination {
  current_page: number;
  data: Group[];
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

export interface GroupQuery {
  page?: number;
  per_page?: number;
  search?: string;
  sort?: string;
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
/* GROUP REQUESTS                                                             */
/* -------------------------------------------------------------------------- */

const GROUPS_ENDPOINT = "/api/v1/groups";

/**
 * Retrieve paginated groups.
 */
export async function getGroupsRequest(
  query: GroupQuery = {}
): Promise<GroupPagination> {
  const response = await api.get<GroupPagination>(GROUPS_ENDPOINT, {
    params: {
      page: query.page ?? 1,
      per_page: query.per_page ?? 10,
      ...(query.search?.trim()
        ? { "filter[search]": query.search.trim() }
        : {}),
      ...(query.sort ? { sort: query.sort } : {})
    }
  });

  return response.data;
}

/**
 * Retrieve one group.
 */
export async function getGroupRequest(id: number): Promise<GroupDetail> {
  const response = await api.get(`${GROUPS_ENDPOINT}/${id}`);

  return unwrap<GroupDetail>(response.data);
}

/**
 * Create a group.
 */
export async function createGroupRequest(
  data: GroupFormInput
): Promise<SubmitResults> {
  try {
    const response = await api.post(GROUPS_ENDPOINT, {
      ...data,
      name: data.name.trim(),
      description: data.description?.trim() || null
    });

    return {
      success: true,
      message: response.data?.message || "Group created successfully."
    };
  } catch (error) {
    return getSubmitError(error);
  }
}

/**
 * Update a group.
 */
export async function updateGroupRequest(
  id: number,
  data: GroupFormInput
): Promise<SubmitResults> {
  try {
    const response = await api.put(`${GROUPS_ENDPOINT}/${id}`, {
      ...data,
      name: data.name.trim(),
      description: data.description?.trim() || null
    });

    return {
      success: true,
      message: response.data?.message || "Group updated successfully."
    };
  } catch (error) {
    return getSubmitError(error);
  }
}

/**
 * Delete a group.
 */
export async function deleteGroupRequest(id: number): Promise<SubmitResults> {
  try {
    const response = await api.delete(`${GROUPS_ENDPOINT}/${id}`);

    return {
      success: true,
      message: response.data?.message || "Group deleted successfully."
    };
  } catch (error) {
    return getSubmitError(error);
  }
}

/* -------------------------------------------------------------------------- */
/* SCHOOL SELECT OPTIONS                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Load searchable schools for the group form.
 */
export async function loadGroupSchools(search: string): Promise<FieldOption[]> {
  const response = await api.get("/api/v1/schools/options");

  return (response.data as Array<{ id: number; name: string }>)
    .filter((school) =>
      school.name.toLowerCase().includes(search.toLowerCase())
    )
    .map((school) => ({
      label: school.name,
      value: school.id
    }));
}

/* -------------------------------------------------------------------------- */
/* COACH SELECT OPTIONS                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Load searchable coaches for the group form.
 */
export async function loadGroupCoaches(search: string): Promise<FieldOption[]> {
  const response = await api.get("/api/v1/coaches/options");

  return (
    response.data as Array<{
      id: number;
      firstname: string;
      lastname: string;
    }>
  )
    .filter((coach) =>
      `${coach.firstname} ${coach.lastname}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    .map((coach) => ({
      label: `${coach.firstname} ${coach.lastname}`,
      value: Number(coach.id)
    }));
}
