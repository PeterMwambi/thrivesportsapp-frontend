import { useSuspenseQuery, type QueryKey } from "@tanstack/react-query";

export function useSuspense<T>(queryKey: QueryKey, fetcher: () => Promise<T>) {
  const { data, ...rest } = useSuspenseQuery({
    queryKey,
    queryFn: fetcher
  });

  return {
    data,
    ...rest
  };
}
