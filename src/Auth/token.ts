const KEY = "access_token";

export type Role = "CAREGIVER" | "FAMILY" | "OLDER-ADULT";

export type TokenPayload = {
  id: string;
  name: string;
  lastname: string;
  email: string;
  role: Role;
  exp: number;
};

export const getToken = () => localStorage.getItem(KEY);
export const setToken = (token: string) => localStorage.setItem(KEY, token);
export const clearToken = () => localStorage.removeItem(KEY);

export const getTokenPayload = (): TokenPayload | null => {
  const token = getToken();
  if (!token) return null;
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
};

// Hay sesión solo si el token existe y no venció (el backend lo emite por 1 hora)
export const isLoggedIn = (): boolean => {
  const payload = getTokenPayload();
  if (!payload || payload.exp * 1000 <= Date.now()) {
    clearToken();
    return false;
  }
  return true;
};