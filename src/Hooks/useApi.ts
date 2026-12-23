import { useQuery } from "@tanstack/react-query";
import { getJson } from "../Auth/Request";
import { getTokenPayload } from "../Auth/token";


export const DASHBOARD_REFRESH = 60_000;


export function useApi<T>(path: string, options: { refreshEvery?: number; enabled?: boolean } = {}) {

  const userId = getTokenPayload()?.id ?? "anon";

  const query = useQuery({
    queryKey: ["api", userId, path],
    queryFn: () => getJson<T>(path),
    enabled: options.enabled ?? true,
    refetchInterval: options.refreshEvery ?? false,
  });

  return {

    data: query.error ? null : (query.data ?? null),
    error: query.error ? query.error.message : null,
    loading: query.isPending,
    reload: () => {
      void query.refetch();
    },
  };
}