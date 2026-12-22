import { QueryClient } from "@tanstack/react-query";

// Configuración común para todos los pedidos de datos de la app
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000, // durante 30 s los datos se consideran frescos
      refetchOnWindowFocus: true, // al volver a la pestaña, se actualiza
      retry: 1,
    },
  },
});
