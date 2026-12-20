import { clearToken, getToken } from "./token";
import { clearActiveGroup } from "../Utils/ActiveGroup";

const API_URL = import.meta.env.VITE_API_URL;

type ApiBody = { msg?: string; message?: string };
type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

async function request<T>(path: string, method: Method = "GET", data?: unknown): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {};
  if (data !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: data !== undefined ? JSON.stringify(data) : undefined,
    });
  } catch {
    // El servidor no respondió (backend apagado, sin internet o CORS)
    throw new Error("No se pudo conectar con el servidor");
  }

  // Si la respuesta no es JSON, usamos un objeto vacío
  const body: unknown = await res.json().catch(() => ({}));

  // Token vencido o inválido: se limpia la sesión y se vuelve al login
  if (res.status === 401 && token) {
    clearToken();
    clearActiveGroup();
    window.location.replace("/login");
  }

  if (!res.ok) {
    const error = body as ApiBody;
    throw new Error(error.msg ?? error.message ?? "No se pudo completar la solicitud");
  }
  return body as T;
}

export const getJson = <T>(path: string) => request<T>(path);
export const postJson = <T>(path: string, data?: unknown) => request<T>(path, "POST", data);
export const putJson = <T>(path: string, data?: unknown) => request<T>(path, "PUT", data);
export const patchJson = <T>(path: string, data?: unknown) => request<T>(path, "PATCH", data);
export const deleteJson = <T>(path: string) => request<T>(path, "DELETE");