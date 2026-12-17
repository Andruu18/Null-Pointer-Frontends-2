const API_URL = import.meta.env.VITE_API_URL;

type ApiBody = { msg?: string; message?: string };

export async function postJson<T>(path: string, data: unknown) {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  // Si la respuesta no es JSON, usamos un objeto vacío
  const body: ApiBody = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(
      body.msg ?? body.message ?? "No se pudo completar la solicitud",
    );
  }
  return body as T;
}