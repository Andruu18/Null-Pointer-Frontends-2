const API_URL = import.meta.env.VITE_API_URL;

export const api = {
  get: async (endpoint: string) => {
    const response = await fetch(`${API_URL}${endpoint}`);

    if (!response.ok) {
      throw new Error("Error al conectar con el backend");
    }

    return response.json();
  }
};