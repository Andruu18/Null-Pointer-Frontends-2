import { useQuery } from "@tanstack/react-query";
import { getJson } from "../Auth/Request";
import { getTokenPayload } from "../Auth/token";

// Las tarjetas del dashboard piden refreshEvery para actualizarse solas
export const DASHBOARD_REFRESH = 60_000;

// Misma forma que antes ({ data, error, loading, reload }), pero ahora
// TanStack Query se encarga del caché y del refresco automático
export function useApi<T>(path: string, options: { refreshEvery?: number } = {}) {
  // El id del usuario va en la clave: si en el dispositivo entra otra persona,
  // no ve los datos que quedaron en caché de la anterior
  const userId = getTokenPayload()?.id ?? "anon";

  const query = useQuery({
    queryKey: ["api", userId, path],
    queryFn: () => getJson<T>(path),
    refetchInterval: options.refreshEvery ?? false,
  });

  return {
    data: query.data ?? null,
    error: query.error ? query.error.message : null,
    loading: query.isPending,
    reload: () => {
      void query.refetch();
    },
  };
}
