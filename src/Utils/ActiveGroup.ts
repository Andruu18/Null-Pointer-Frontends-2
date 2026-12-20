import { getTokenPayload } from "../Auth/token";

// Grupo con el que la persona está trabajando, guardado en este dispositivo
const KEY = "cerca_active_group";

export type ActiveGroup = { id: string; name: string };
type Stored = ActiveGroup & { userId: string };

export const getActiveGroup = (): ActiveGroup | null => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as Stored;
    // Si en el dispositivo inició sesión otra persona, no se usa su grupo
    const user = getTokenPayload();
    if (!user || saved.userId !== user.id) return null;
    return { id: saved.id, name: saved.name };
  } catch {
    return null;
  }
};

export const setActiveGroup = (group: ActiveGroup) => {
  const user = getTokenPayload();
  if (!user) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...group, userId: user.id }));
  } catch {
    // sin localStorage: el grupo activo dura solo esta pantalla
  }
};

export const clearActiveGroup = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // nada que limpiar
  }
};

// Elige el grupo guardado si sigue en la lista; si no, el primero
export const pickActiveGroup = <G extends { _id: string }>(groups: G[]): G | null => {
  if (groups.length === 0) return null;
  const saved = getActiveGroup();
  return groups.find((g) => g._id === saved?.id) ?? groups[0];
};