import { isAxiosError } from "axios";

import api from "@/src/lib/api";

import type { SubmitResults } from "@/src/types/form";
import type { RecycleBinFilters } from "./schema";

/* -------------------------------------------------------------------------- */
/* TYPES                                                                      */
/* -------------------------------------------------------------------------- */

export interface RecycleBinItem {
  id: number;
  type: string;
  type_label: string;
  name: string;
  deleted_at: string | null;
}

export interface RecycleBinPagination {
  current_page: number;
  data: RecycleBinItem[];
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

export interface RecycleBinQuery extends RecycleBinFilters {
  page?: number;
  per_page?: number;
}

/* -------------------------------------------------------------------------- */
/* HELPERS                                                                    */
/* -------------------------------------------------------------------------- */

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

async function executeAction(
  action: () => Promise<{ data?: { message?: string }; message?: string }>,
  fallbackMessage: string
): Promise<SubmitResults> {
  try {
    const response = await action();

    return {
      success: true,
      message: response.data?.message || response.message || fallbackMessage
    };
  } catch (error) {
    return {
      success: false,
      message: getErrorMessage(error)
    };
  }
}

/* -------------------------------------------------------------------------- */
/* RECYCLE BIN REQUESTS                                                       */
/* -------------------------------------------------------------------------- */

const RECYCLE_BIN_ENDPOINT = "/api/v1/recycle-bin";

/**
 * Retrieve paginated deleted records.
 */
export async function getRecycleBinRequest(
  query: RecycleBinQuery = {}
): Promise<RecycleBinPagination> {
  const response = await api.get<RecycleBinPagination>(RECYCLE_BIN_ENDPOINT, {
    params: {
      page: query.page ?? 1,
      per_page: query.per_page ?? 10,
      ...(query.search?.trim() ? { search: query.search.trim() } : {}),
      ...(query.type ? { type: query.type } : {})
    }
  });

  return response.data;
}

/**
 * Restore a deleted record.
 */
export async function restoreRecycleBinRequest(
  item: Pick<RecycleBinItem, "id" | "type">
): Promise<SubmitResults> {
  return executeAction(
    () => api.post(`${RECYCLE_BIN_ENDPOINT}/${item.type}/${item.id}/restore`),
    "Record restored successfully."
  );
}

/**
 * Permanently delete a record.
 */
export async function permanentlyDeleteRecycleBinRequest(
  item: Pick<RecycleBinItem, "id" | "type">
): Promise<SubmitResults> {
  return executeAction(
    () => api.delete(`${RECYCLE_BIN_ENDPOINT}/${item.type}/${item.id}`),
    "Record permanently deleted."
  );
}

/**
 * Permanently delete all deleted records.
 */
export async function emptyRecycleBinRequest(): Promise<SubmitResults> {
  return executeAction(
    () => api.delete(RECYCLE_BIN_ENDPOINT),
    "Recycle Bin emptied successfully."
  );
}
