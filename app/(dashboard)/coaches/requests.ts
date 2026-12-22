import axios from "axios";

import api from "@/src/lib/api";

import type { SubmitResults } from "@/src/types/form";
import type { CoachFormInput } from "./schema";

/* -------------------------------------------------------------------------- */
/* TYPES                                                                      */
/* -------------------------------------------------------------------------- */
export interface Coach {
  id: number;
  firstname: string;
  lastname: string;
  fullname: string;
  email: string | null;
  phone_number: string | null;
  gender: string | null;
  groups_count: number;
  date_created: string | null;
  last_updated: string | null;
  image_url: string | null;
}

export interface CoachPagination {
  current_page: number;
  data: Coach[];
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

export interface CoachQuery {
  page?: number;
  per_page?: number;
  search?: string;
  sort?: string;
}

export interface CoachGroup {
  id: number;
  name: string;
  school: string | null;
}

export interface CoachDetail extends Coach {
  groups: CoachGroup[];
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
/* FETCH COACHES                                                              */
/* -------------------------------------------------------------------------- */

export async function getCoachesRequest(
  query: CoachQuery = {}
): Promise<CoachPagination> {
  try {
    const response = await api.get<CoachPagination>("/api/v1/coaches", {
      params: {
        page: query.page ?? 1,
        per_page: query.per_page ?? 10,
        ...(query.search ? { "filter[search]": query.search.trim() } : {}),
        ...(query.sort ? { sort: query.sort } : {})
      }
    });

    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "Unable to retrieve coaches."));
  }
}

/* -------------------------------------------------------------------------- */
/* FETCH SINGLE COACH                                                         */
/* -------------------------------------------------------------------------- */

export async function getCoachRequest(id: number): Promise<CoachDetail> {
  try {
    const response = await api.get<LaravelResponse<CoachDetail> | CoachDetail>(
      `/api/v1/coaches/${id}`
    );

    return unwrap(response.data);
  } catch (error) {
    throw new Error(
      getErrorMessage(error, "Unable to retrieve coach details.")
    );
  }
}

/* -------------------------------------------------------------------------- */
/* CREATE COACH                                                               */
/* -------------------------------------------------------------------------- */

export async function createCoachRequest(
  values: CoachFormInput
): Promise<SubmitResults> {
  try {
    const response = await api.post<LaravelSuccessResponse<Coach>>(
      "/api/v1/coaches",
      {
        firstname: values.firstname.trim(),
        lastname: values.lastname.trim(),
        email: values.email.trim(),
        phone_number: values.phone_number.trim() || null,
        gender: values.gender.trim() || null
      }
    );

    return {
      success: response.data.success,
      message: response.data.message
    };
  } catch (error) {
    return getSubmitError(error, "Unable to create coach.");
  }
}

/* -------------------------------------------------------------------------- */
/* UPDATE COACH                                                               */
/* -------------------------------------------------------------------------- */

export async function updateCoachRequest(
  id: number,
  values: CoachFormInput
): Promise<SubmitResults> {
  try {
    const response = await api.put<LaravelSuccessResponse<Coach>>(
      `/api/v1/coaches/${id}`,
      {
        firstname: values.firstname.trim(),
        lastname: values.lastname.trim(),
        email: values.email.trim(),
        phone_number: values.phone_number.trim() || null,
        gender: values.gender.trim() || null
      }
    );

    return {
      success: response.data.success,
      message: response.data.message
    };
  } catch (error) {
    return getSubmitError(error, "Unable to update coach.");
  }
}

/* -------------------------------------------------------------------------- */
/* DELETE COACH                                                               */
/* -------------------------------------------------------------------------- */

export async function deleteCoachRequest(id: number): Promise<SubmitResults> {
  try {
    const response = await api.delete<{
      success: boolean;
      message: string;
    }>(`/api/v1/coaches/${id}`);

    return {
      success: response.data.success,
      message: response.data.message
    };
  } catch (error) {
    return getSubmitError(error, "Unable to delete coach.");
  }
}
