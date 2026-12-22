import { isAxiosError } from "axios";

import api from "@/src/lib/api";

import type { SubmitResults } from "@/src/types/form";

import type { TermFormInput } from "./schema";

/* -------------------------------------------------------------------------- */
/* TYPES                                                                      */
/* -------------------------------------------------------------------------- */

export interface Term {
  id: number;
  name: string;
  year: number;
  start_date: string;
  end_date: string;
  description: string | null;
  status: "upcoming" | "active" | "completed";
  attendance_lists_count?: number;
  date_created: string;
  last_updated: string;
}

export interface TermAttendanceGroup {
  id: number;
  name: string;
}

export interface TermAttendanceList {
  id: number;
  name: string;
  description: string | null;
  group_id: number;
  created_by: number;
  group: TermAttendanceGroup | null;
  created_at: string;
}

export interface TermDetail extends Term {
  attendance_lists: TermAttendanceList[];
}

export interface TermPagination {
  current_page: number;
  data: Term[];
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

export interface TermQuery {
  page?: number;
  per_page?: number;
  search?: string;
  sort?: string;
  year?: number;
  status?: Term["status"];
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
/* TERM REQUESTS                                                              */
/* -------------------------------------------------------------------------- */

const TERMS_ENDPOINT = "/api/v1/terms";

/**
 * Retrieve paginated terms.
 */
export async function getTermsRequest(
  query: TermQuery = {}
): Promise<TermPagination> {
  const response = await api.get<TermPagination>(TERMS_ENDPOINT, {
    params: {
      page: query.page ?? 1,
      per_page: query.per_page ?? 10,
      ...(query.search?.trim()
        ? { "filter[search]": query.search.trim() }
        : {}),
      ...(query.year ? { "filter[year]": query.year } : {}),
      ...(query.status ? { "filter[status]": query.status } : {}),
      ...(query.sort ? { sort: query.sort } : {})
    }
  });

  return response.data;
}

/**
 * Retrieve one term with its attendance lists.
 */
export async function getTermRequest(id: number): Promise<TermDetail> {
  const response = await api.get(`${TERMS_ENDPOINT}/${id}`);

  return unwrap<TermDetail>(response.data);
}

/**
 * Create a term.
 */
export async function createTermRequest(
  data: TermFormInput
): Promise<SubmitResults> {
  try {
    const response = await api.post(TERMS_ENDPOINT, {
      ...data,
      name: data.name.trim(),
      description: data.description?.trim() || null
    });

    return {
      success: true,
      message: response.data?.message || "Term created successfully."
    };
  } catch (error) {
    return getSubmitError(error);
  }
}

/**
 * Update a term.
 */
export async function updateTermRequest(
  id: number,
  data: TermFormInput
): Promise<SubmitResults> {
  try {
    const response = await api.put(`${TERMS_ENDPOINT}/${id}`, {
      ...data,
      name: data.name.trim(),
      description: data.description?.trim() || null
    });

    return {
      success: true,
      message: response.data?.message || "Term updated successfully."
    };
  } catch (error) {
    return getSubmitError(error);
  }
}

/**
 * Delete a term.
 */
export async function deleteTermRequest(id: number): Promise<SubmitResults> {
  try {
    const response = await api.delete(`${TERMS_ENDPOINT}/${id}`);

    return {
      success: true,
      message: response.data?.message || "Term deleted successfully."
    };
  } catch (error) {
    return getSubmitError(error);
  }
}
