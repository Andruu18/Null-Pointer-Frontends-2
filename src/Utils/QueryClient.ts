import { QueryClient } from "@tanstack/react-query";

// Configuración común para todos los pedidos de datos de la app
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 0, // cada pantalla pide los datos al abrirse
      gcTime: 0, // al salir de la pantalla se borran: son datos de salud y permisos
      refetchOnWindowFocus: true, // al volver a la pestaña, se actualiza
      retry: 1,
    },
  },
});
