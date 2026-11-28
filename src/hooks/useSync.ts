import { useQuery, type QueryKey } from "@tanstack/react-query";

type UseSyncProps<T> = {
  id: string | number;
  queryKey: QueryKey;
  fetchFn: (id: string | number) => Promise<T>;
  enabled?: boolean;
};

export function useSync<T>({
  id,
  queryKey,
  fetchFn,
  enabled = true
}: UseSyncProps<T>) {
  return useQuery({
    queryKey,
    queryFn: () => fetchFn(id),
    enabled: enabled && !!id
  });
}
