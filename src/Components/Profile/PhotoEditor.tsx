import { useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { Camera, Trash2 } from "lucide-react";
import { removeAvatar, saveAvatar, useAvatar } from "../../Utils/Avatar";
import UserAvatar from "./UserAvatar";
import ui from "../../Pages/Group.module.css";
import styles from "./ProfileCard.module.css";


export default function PhotoEditor({ children }: { children: ReactNode }) {
  const avatar = useAvatar();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (action: () => Promise<void>, success: string) => {
    setBusy(true);
    setNotice(null);
    setError(null);
    try {
      await action();
      setNotice(success);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo cambiar la foto");
    }
    setBusy(false);
  };

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = ""; // permite volver a elegir la misma foto
    if (file) void run(() => saveAvatar(file), "Guardamos tu foto.");
  };

  return (
    <>
      <div className={styles.heroRow}>
        <div className={styles.photo}>
          <UserAvatar large />
        </div>
        {children}
        <div className={ui.actions}>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            hidden
            aria-label="Elegir foto"
            onChange={handleFile}
          />
          <button
            type="button"
            className={`${ui.btn} ${ui.btnOutline}`}
            disabled={busy}
            onClick={() => inputRef.current?.click()}
          >
            <Camera size={20} aria-hidden="true" />
            {busy ? "Guardando..." : avatar ? "Cambiar foto" : "Agregar foto"}
          </button>
          {avatar && (
            <button
              type="button"
              className={`${ui.btn} ${ui.btnGhost}`}
              disabled={busy}
              onClick={() => run(removeAvatar, "Quitamos tu foto.")}
            >
              <Trash2 size={20} aria-hidden="true" /> Quitar foto
            </button>
          )}
        </div>
      </div>
      <div aria-live="polite">{notice && <p className={ui.success}>{notice}</p>}</div>
      {error && (
        <div className={ui.formError} role="alert">
          {error}
        </div>
      )}
    </>
  );
}