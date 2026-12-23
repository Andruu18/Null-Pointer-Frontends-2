import { useId, useState } from "react";
import { Accessibility } from "lucide-react";
import { savePreferences, usePreferences, type Preferences } from "../../Utils/Preferences";
import { isSpeechSupported } from "../../Utils/Speech";
import ui from "../../Pages/Group.module.css";
import styles from "./AccessibilityCard.module.css";

const FONT_OPTIONS = [
  { value: "small", label: "Chica", sample: "1rem" },
  { value: "normal", label: "Normal", sample: "1.4rem" },
  { value: "large", label: "Grande", sample: "1.9rem" },
] as const;

const SWITCHES = [
  { key: "highContrast", label: "Alto contraste", help: "Letras y bordes más marcados" },
  { key: "darkMode", label: "Modo oscuro", help: "Fondo oscuro, para que la pantalla canse menos" },
  {
    key: "readAloud",
    label: "Escuchar la pantalla",
    help: "Agrega un botón que lee en voz alta lo que ves",
  },
] as const;

export default function AccessibilityCard() {
  const titleId = useId();
  const fontTitleId = useId();
  const preferences = usePreferences();
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const save = async (changes: Partial<Preferences>) => {
    setNotice(null);
    setError(null);
    try {
      await savePreferences(changes);
      setNotice("Guardamos tu elección.");
    } catch {
      setError("El cambio quedó en este dispositivo, pero no se pudo guardar en tu cuenta.");
    }
  };

  return (
    <section className={ui.card} aria-labelledby={titleId}>
      <h2 id={titleId} className={ui.cardTitle}>
        <Accessibility size={26} aria-hidden="true" /> Accesibilidad
      </h2>

      <div aria-live="polite">{notice && <p className={ui.success}>{notice}</p>}</div>
      {error && (
        <div className={ui.formError} role="alert">
          {error}
        </div>
      )}

      <p id={fontTitleId} className={ui.cardText}>
        Tamaño de letra
      </p>
      <div role="group" aria-labelledby={fontTitleId} className={styles.options}>
        {FONT_OPTIONS.map((o) => (
          <button
            key={o.value}
            type="button"
            className={styles.option}
            aria-pressed={preferences.fontSize === o.value}
            onClick={() => save({ fontSize: o.value })}
          >
            <span style={{ fontSize: o.sample }} aria-hidden="true">
              A
            </span>
            {o.label}
          </button>
        ))}
      </div>

      <ul className={ui.switchList}>
        {SWITCHES.map((o) => {
          const available = o.key !== "readAloud" || isSpeechSupported();
          const on = available && preferences[o.key];
          return (
            <li key={o.key} className={ui.switchRow}>
              <div className={ui.rowText}>
                <strong>{o.label}</strong>
                <span>
                  {available
                    ? o.help
                    : "Este navegador no lo permite. Probá con Chrome o Edge."}
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={on}
                aria-label={o.label}
                className={ui.switch}
                disabled={!available}
                onClick={() => save({ [o.key]: !on })}
              >
                <span className={ui.switchTrack} aria-hidden="true">
                  <span className={ui.switchThumb} />
                </span>
                <span className={ui.switchText} aria-hidden="true">
                  {on ? "Activado" : "Desactivado"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}