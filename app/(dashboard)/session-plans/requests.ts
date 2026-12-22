import { isAxiosError } from "axios";

import api from "@/src/lib/api";

import type { FieldOption, SubmitResults } from "@/src/types/form";

import type { SessionPlanFormInput } from "./schema";

/* -------------------------------------------------------------------------- */
/* TYPES                                                                      */
/* -------------------------------------------------------------------------- */

export interface SessionPlanCoach {
  id: number;
  fullname?: string;
  firstname?: string;
  lastname?: string;
}

export interface SessionPlanGroup {
  id: number;
  name: string;
  school_id: number;
  school?: {
    id: number;
    name: string;
  } | null;
}

export interface SessionPlanActivity {
  name: string;
  duration: string;
  tasks: string[];
}

export interface SessionPlan extends SessionPlanFormInput {
  id: number;
  coach: SessionPlanCoach;
  group: SessionPlanGroup;
  created_at: string;
  updated_at: string;
}

export interface SessionPlanDetail extends SessionPlan {}

export interface SessionPlanPagination {
  current_page: number;
  data: SessionPlan[];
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

export interface SessionPlanQuery {
  page?: number;
  per_page?: number;
  search?: string;
  sort?: string;
  coach_id?: number;
  group_id?: number;
  category?: string;
  session_date?: string;
}

interface ApiResponse<T> {
  data: T;
  message?: string;
}

interface SessionPlanOptionsResponse {
  coaches: Array<{
    id: number;
    fullname: string;
  }>;
}

/* -------------------------------------------------------------------------- */
/* HELPERS                                                                    */
/* -------------------------------------------------------------------------- */

function unwrap<T>(response: unknown): T {
  const body = response as ApiResponse<T>;

  return body?.data ?? (response as T);
}

function normalizeDate(value: string | null | undefined) {
  if (!value) return "";

  return value.slice(0, 10);
}

function normalizeTime(value: string | null | undefined) {
  if (!value) return null;

  return value.slice(0, 5);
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
/* SESSION PLAN REQUESTS                                                      */
/* -------------------------------------------------------------------------- */

const SESSION_PLANS_ENDPOINT = "/api/v1/session-plans";

/**
 * Retrieve paginated session plans.
 */
export async function getSessionPlansRequest(
  query: SessionPlanQuery = {}
): Promise<SessionPlanPagination> {
  const response = await api.get<SessionPlanPagination>(
    SESSION_PLANS_ENDPOINT,
    {
      params: {
        page: query.page ?? 1,
        per_page: query.per_page ?? 10,
        ...(query.search?.trim()
          ? { "filter[search]": query.search.trim() }
          : {}),
        ...(query.coach_id ? { "filter[coach_id]": query.coach_id } : {}),
        ...(query.group_id ? { "filter[group_id]": query.group_id } : {}),
        ...(query.category ? { "filter[category]": query.category } : {}),
        ...(query.session_date
          ? { "filter[session_date]": query.session_date }
          : {}),
        ...(query.sort ? { sort: query.sort } : {})
      }
    }
  );

  return {
    ...response.data,
    data: response.data.data.map((sessionPlan) => ({
      ...sessionPlan,
      session_date: normalizeDate(sessionPlan.session_date),
      start_time: normalizeTime(sessionPlan.start_time) ?? "",
      end_time: normalizeTime(sessionPlan.end_time) ?? ""
    }))
  };
}

/**
 * Retrieve one session plan.
 */
export async function getSessionPlanRequest(
  id: number
): Promise<SessionPlanDetail> {
  const response = await api.get(`${SESSION_PLANS_ENDPOINT}/${id}`);

  const sessionPlan = unwrap<SessionPlanDetail>(response.data);

  return {
    ...sessionPlan,
    session_date: normalizeDate(sessionPlan.session_date),
    start_time: normalizeTime(sessionPlan.start_time) ?? "",
    end_time: normalizeTime(sessionPlan.end_time) ?? ""
  };
}

/**
 * Prepare session plan data for submission.
 *
 * school_id is only used by the frontend to filter groups.
 * It is not part of the session plan API payload.
 */
function prepareSessionPlanData(data: SessionPlanFormInput) {
  return {
    coach_id: data.coach_id,
    group_id: data.group_id,
    topic: data.topic.trim(),
    objective: data.objective.trim() || null,
    category: data.category.trim(),
    session_date: data.session_date || null,
    start_time: normalizeTime(data.start_time),
    end_time: normalizeTime(data.end_time),
    duration_minutes: data.duration_minutes || null,
    location: data.location.trim() || null,
    equipment: data.equipment ?? {},
    activities: data.activities.map((activity) => ({
      name: activity.name.trim(),
      duration: activity.duration.trim(),
      tasks: activity.tasks.map((task) => task.trim())
    }))
  };
}

/**
 * Create a session plan.
 */
export async function createSessionPlanRequest(
  data: SessionPlanFormInput
): Promise<SubmitResults> {
  try {
    const response = await api.post(
      SESSION_PLANS_ENDPOINT,
      prepareSessionPlanData(data)
    );

    return {
      success: true,
      message: response.data?.message || "Session plan created successfully."
    };
  } catch (error) {
    return getSubmitError(error);
  }
}

/**
 * Update a session plan.
 */
export async function updateSessionPlanRequest(
  id: number,
  data: SessionPlanFormInput
): Promise<SubmitResults> {
  try {
    const response = await api.put(
      `${SESSION_PLANS_ENDPOINT}/${id}`,
      prepareSessionPlanData(data)
    );

    return {
      success: true,
      message: response.data?.message || "Session plan updated successfully."
    };
  } catch (error) {
    return getSubmitError(error);
  }
}

/**
 * Delete a session plan.
 */
export async function deleteSessionPlanRequest(
  id: number
): Promise<SubmitResults> {
  try {
    const response = await api.delete(`${SESSION_PLANS_ENDPOINT}/${id}`);

    return {
      success: true,
      message: response.data?.message || "Session plan deleted successfully."
    };
  } catch (error) {
    return getSubmitError(error);
  }
}

/**
 * Export a session plan.
 */
export async function exportSessionPlanRequest(id: number): Promise<Blob> {
  const response = await api.get(`/api/v1/session-plans/${id}/export`, {
    responseType: "blob"
  });

  return response.data;
}

/* -------------------------------------------------------------------------- */
/* SESSION PLAN SELECT OPTIONS                                                */
/* -------------------------------------------------------------------------- */

/**
 * Retrieve coaches for the session plan form.
 */
async function getSessionPlanOptions(): Promise<SessionPlanOptionsResponse> {
  const response = await api.get(`${SESSION_PLANS_ENDPOINT}/options`);

  return response.data;
}

/**
 * Load searchable coaches.
 */
export async function loadSessionPlanCoaches(
  search: string
): Promise<FieldOption[]> {
  const { coaches } = await getSessionPlanOptions();

  return coaches
    .filter((coach) =>
      coach.fullname.toLowerCase().includes(search.trim().toLowerCase())
    )
    .map((coach) => ({
      label: coach.fullname,
      value: coach.id
    }));
}
