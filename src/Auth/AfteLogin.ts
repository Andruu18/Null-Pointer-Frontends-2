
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

    return path && path.startsWith("/") && !path.startsWith("//") ? path : "/";
  } catch {
    return "/";
  }
};