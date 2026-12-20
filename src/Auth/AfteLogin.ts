// Guarda a dónde quería ir la persona antes de iniciar sesión
// (por ejemplo, un enlace de invitación) para llevarla ahí después del login.
const KEY = "cerca_after_login";

export const rememberAfterLogin = (path: string) => {
  try {
    sessionStorage.setItem(KEY, path);
  } catch {
    // sin sessionStorage: después del login se va al inicio
  }
};

export const takeAfterLogin = (): string => {
  try {
    const path = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    // Solo rutas internas de la app
    return path && path.startsWith("/") && !path.startsWith("//") ? path : "/";
  } catch {
    return "/";
  }
};