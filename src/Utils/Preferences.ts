import { useSyncExternalStore } from "react";
import { getJson, putJson } from "../Auth/Request";
import { getTokenPayload } from "../Auth/token";

const KEY = "cerca_preferences";

export const FONT_SCALES = { small: 87.5, normal: 100, large: 125 } as const;
export type FontScale = keyof typeof FONT_SCALES;
export type Preferences = {
  fontSize: FontScale;
  highContrast: boolean;
  darkMode: boolean;
  readAloud: boolean;
};

const DEFAULTS: Preferences = {
  fontSize: "normal",
  highContrast: false,
  darkMode: false,
  readAloud: false,
};


const readStored = (): Preferences => {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
  } catch {
    return DEFAULTS;
  }
};

let current = readStored();
let loadedFor: string | null = null;
const listeners = new Set<() => void>();

const apply = (next: Preferences) => {
  current = next;
  const root = document.documentElement;
  root.style.fontSize = `${FONT_SCALES[next.fontSize] ?? FONT_SCALES.normal}%`;
  root.dataset.contrast = next.highContrast ? "high" : "normal";
  root.dataset.theme = next.darkMode ? "dark" : "light";
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // sin localStorage: se aplica igual en esta sesión
  }
  listeners.forEach((listener) => listener());
};

export const applyStoredPreferences = () => apply(current);


export const savePreferences = async (changes: Partial<Preferences>) => {
  apply({ ...current, ...changes });
  await putJson("/preferences", current);
};


export const loadPreferences = async () => {
  const userId = getTokenPayload()?.id;
  if (!userId || loadedFor === userId) return;
  loadedFor = userId;
  const before = current;
  try {
    const { preferences } = await getJson<{ preferences: Preferences | null }>("/preferences");

    if (preferences && current === before) apply(preferences);
  } catch {
    loadedFor = null;
  }
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const usePreferences = () => useSyncExternalStore(subscribe, () => current);