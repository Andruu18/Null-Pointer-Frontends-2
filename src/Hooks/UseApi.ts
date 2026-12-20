import { useCallback, useEffect, useState } from "react";
import { getJson } from "../Auth/Request";

type State<T> = { data: T | null; error: string | null; loading: boolean };

// Trae datos con GET y devuelve { data, loading, error, reload }
export function useApi<T>(path: string) {
  const [state, setState] = useState<State<T>>({ data: null, error: null, loading: true });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false; // evita actualizar si el componente ya se desmontó

    getJson<T>(path)
      .then((data) => {
        if (!cancelled) setState({ data, error: null, loading: false });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState((prev) => ({
            data: prev.data,
            error: error instanceof Error ? error.message : "No se pudo conectar con el servidor",
            loading: false,
          }));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [path, version]);

  // Vuelve a pedir los datos, por ejemplo después de crear o modificar algo
  const reload = useCallback(() => {
    setState((prev) => ({ ...prev, loading: true }));
    setVersion((v) => v + 1);
  }, []);

  return { ...state, reload };
}