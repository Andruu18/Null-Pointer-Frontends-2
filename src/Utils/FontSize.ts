const KEY = "cerca_font_scale";

export const FONT_SCALES = { small: 87.5, normal: 100, large: 125 } as const;
export type FontScale = keyof typeof FONT_SCALES;

export const getFontScale = (): FontScale => {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === "small" || saved === "large" ? saved : "normal";
  } catch {
    return "normal";
  }
};

export const setFontScale = (scale: FontScale) => {
  try {
    localStorage.setItem(KEY, scale);
  } catch {
    // sin localStorage: se aplica igual en esta sesión
  }
  document.documentElement.style.fontSize = `${FONT_SCALES[scale]}%`;
};

export const applyStoredFontScale = () => setFontScale(getFontScale());