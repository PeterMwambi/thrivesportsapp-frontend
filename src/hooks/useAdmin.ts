import { useEffect, useMemo, useState } from "react";
import { useDebounce } from "use-debounce";
import { produce } from "immer";
import type { QueryKey } from "@tanstack/react-query";

import { useSuspense } from "./useSuspense";

type UseAdminProps<TFilters, TData> = {
  defaultFilters: TFilters;
  search: string;
  queryKey: QueryKey;
  fetchFn: (params: {
    page: number;
    per_page: number;
    filters: TFilters;
  }) => Promise<TData>;
  defaultPageSize?: number;
  debounceMs?: number;
};

export function useAdmin<TFilters, TData>({
  search,
  defaultFilters,
  queryKey,
  fetchFn,
  defaultPageSize = 12,
  debounceMs = 2000
}: UseAdminProps<TFilters, TData>) {
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: defaultPageSize
  });

  const [filters, setFilters] = useState(defaultFilters);

  const [debouncedSearch] = useDebounce(search, debounceMs);

  const debouncedFilters = useMemo(
    () =>
      produce(filters, (draft) => {
        (draft as { search?: string }).search = debouncedSearch;
      }),
    [filters, debouncedSearch]
  );

  useEffect(() => {
    setPagination((previous) =>
      previous.pageIndex === 0 ? previous : { ...previous, pageIndex: 0 }
    );
  }, [debouncedSearch, filters]);

  const resource = useSuspense(
    [...queryKey, pagination.pageIndex, pagination.pageSize, debouncedFilters],
    () =>
      fetchFn({
        page: pagination.pageIndex + 1,
        per_page: pagination.pageSize,
        filters: debouncedFilters
      })
  );

  const setNestedValue = (
    obj: Record<string, unknown>,
    path: string,
    value: unknown
  ) => {
    const keys = path.split(".");
    const last = keys.pop();

    if (!last) return;

    let current = obj;

    for (const key of keys) {
      const next = current[key];

      if (typeof next !== "object" || next === null || Array.isArray(next)) {
        return;
      }

      current = next as Record<string, unknown>;
    }

    current[last] = value;
  };

  const handleFilterChange = (path: string, value: unknown) => {
    setFilters((previous) =>
      produce(previous, (draft) => {
        setNestedValue(draft as Record<string, unknown>, path, value);
      })
    );
  };

  const handleResetFilters = () => {
    setFilters(defaultFilters);
  };

  return {
    ...resource,
    pagination,
    setPagination,
    filters,
    setFilters,
    handleFilterChange,
    handleResetFilters
  };
}
