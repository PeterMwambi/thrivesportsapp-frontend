import axios from "axios";

import api from "@/src/lib/api";

import type { SubmitResults } from "@/src/types/form";
import type { SchoolFormInput } from "./schema";

/* -------------------------------------------------------------------------- */
/* TYPES                                                                      */
/* -------------------------------------------------------------------------- */

export interface SchoolGroup {
  id: number;
  name: string;
  students_count: number;
}

export interface School {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  groups_count: number;
  coaches_count: number;
  date_created: string | null;
  last_updated: string | null;
}

export interface SchoolCoach {
  id: number;
  firstname: string;
  lastname: string;
  phone_number: string | null;
}

export interface SchoolDetail extends School {
  students_count: number;
  groups: SchoolGroup[];
  coaches: SchoolCoach[];
}

export interface SchoolPagination {
  current_page: number;
  data: School[];
  first_page_url: string | null;
  from: number | null;
  last_page: number;
  last_page_url: string | null;
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number | null;
  total: number;
}

export interface SchoolQuery {
  page?: number;
  per_page?: number;
  search?: string;
  sort?: string;
}

/* -------------------------------------------------------------------------- */
/* RESPONSE TYPES                                                             */
/* -------------------------------------------------------------------------- */

interface LaravelResponse<T> {
  data: T;
}

interface LaravelSuccessResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

interface LaravelErrorResponse {
  message?: string;
  errors?: Record<string, string | string[]>;
}

/* -------------------------------------------------------------------------- */
/* RESPONSE HELPERS                                                           */
/* -------------------------------------------------------------------------- */

function unwrap<T>(response: LaravelResponse<T> | T): T {
  if (response && typeof response === "object" && "data" in response) {
    return response.data;
  }

  return response as T;
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<LaravelErrorResponse>(error)) {
    const response = error.response?.data;

    const validationErrors = response?.errors;

    if (validationErrors) {
      const firstError = Object.values(validationErrors)[0];

      if (Array.isArray(firstError)) {
        return firstError[0] || "Please check your details.";
      }

      if (typeof firstError === "string") {
        return firstError;
      }
    }

    return response?.message || fallback;
  }

  return error instanceof Error ? error.message : fallback;
}

function getValidationErrors(
  error: unknown
): Record<string, string | string[]> | undefined {
  if (!axios.isAxiosError<LaravelErrorResponse>(error)) {
    return undefined;
  }

  return error.response?.data?.errors;
}

function getSubmitError(error: unknown, fallback: string): SubmitResults {
  return {
    success: false,
    message: getErrorMessage(error, fallback),
    errors: getValidationErrors(error)
  };
}

/* -------------------------------------------------------------------------- */
/* FETCH SCHOOLS                                                              */
/* -------------------------------------------------------------------------- */

export async function getSchoolsRequest(
  query: SchoolQuery = {}
): Promise<SchoolPagination> {
  try {
    const response = await api.get<SchoolPagination>("/api/v1/schools", {
      params: {
        page: query.page ?? 1,
        per_page: query.per_page ?? 10,
        ...(query.search ? { "filter[search]": query.search.trim() } : {}),
        ...(query.sort ? { sort: query.sort } : {})
      }
    });

    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "Unable to retrieve schools."));
  }
}

/* -------------------------------------------------------------------------- */
/* FETCH SINGLE SCHOOL                                                        */
/* -------------------------------------------------------------------------- */

export async function getSchoolRequest(id: number): Promise<SchoolDetail> {
  try {
    const response = await api.get<
      LaravelResponse<SchoolDetail> | SchoolDetail
    >(`/api/v1/schools/${id}`);

    return unwrap(response.data);
  } catch (error) {
    throw new Error(
      getErrorMessage(error, "Unable to retrieve school details.")
    );
  }
}

/* -------------------------------------------------------------------------- */
/* CREATE SCHOOL                                                              */
/* -------------------------------------------------------------------------- */

export async function createSchoolRequest(
  values: SchoolFormInput
): Promise<SubmitResults> {
  try {
    const response = await api.post<LaravelSuccessResponse<School>>(
      "/api/v1/schools",
      {
        name: values.name.trim(),
        email: values.email.trim() || null,
        phone: values.phone.trim() || null
      }
    );

    return {
      success: response.data.success,
      message: response.data.message
    };
  } catch (error) {
    return getSubmitError(error, "Unable to create school.");
  }
}

/* -------------------------------------------------------------------------- */
/* UPDATE SCHOOL                                                              */
/* -------------------------------------------------------------------------- */

export async function updateSchoolRequest(
  id: number,
  values: SchoolFormInput
): Promise<SubmitResults> {
  try {
    const response = await api.put<LaravelSuccessResponse<School>>(
      `/api/v1/schools/${id}`,
      {
        name: values.name.trim(),
        email: values.email.trim() || null,
        phone: values.phone.trim() || null
      }
    );

    return {
      success: response.data.success,
      message: response.data.message
    };
  } catch (error) {
    return getSubmitError(error, "Unable to update school.");
  }
}

/* -------------------------------------------------------------------------- */
/* DELETE SCHOOL                                                              */
/* -------------------------------------------------------------------------- */

export async function deleteSchoolRequest(id: number): Promise<SubmitResults> {
  try {
    const response = await api.delete<{
      success: boolean;
      message: string;
    }>(`/api/v1/schools/${id}`);

    return {
      success: response.data.success,
      message: response.data.message
    };
  } catch (error) {
    return getSubmitError(error, "Unable to delete school.");
  }
}
