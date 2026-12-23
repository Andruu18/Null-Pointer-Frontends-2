import { useEffect, useId, useState } from "react";
import { useNavigate } from "react-router";
import { BellOff } from "lucide-react";
import { getTokenPayload } from "../../Auth/token";
import { getPushStatus, subscribeToPush, type PushStatus } from "../../Utils/Push";
import ui from "../../Pages/Group.module.css";
import styles from "./NotificationsPrompt.module.css";


const KEY = "cerca_push_prompt";
const sessionId = () => String(getTokenPayload()?.exp ?? "");

export default function NotificationsPrompt() {
  const navigate = useNavigate();
  const titleId = useId();
  const [status, setStatus] = useState<PushStatus | null>(null);
  const [closed, setClosed] = useState(() => sessionStorage.getItem(KEY) === sessionId());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getPushStatus()
      .then(setStatus)
      .catch(() => setStatus("unsupported"));
  }, []);

  const close = () => {
    sessionStorage.setItem(KEY, sessionId());
    setClosed(true);
  };

  const activate = async () => {
    setBusy(true);
    setError(null);
    try {
      await subscribeToPush();
      setStatus("on");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudieron activar las notificaciones");
      setStatus(await getPushStatus().catch(() => "unsupported" as const));
    }
    setBusy(false);
  };


  if (closed || status === null || status === "on" || status === "unsupported") return null;

  return (
    <section className={styles.prompt} role="dialog" aria-labelledby={titleId}>
      <h2 id={titleId} className={ui.cardTitle}>
        <BellOff size={24} aria-hidden="true" /> Notificaciones desactivadas
      </h2>
      <p className={ui.cardText}>
        No vas a recibir avisos en este dispositivo cuando Cerca esté cerrada.
      </p>
      {error && (
        <div className={ui.formError} role="alert">
          {error}
        </div>
      )}
      <div className={ui.actions}>
        {status === "off" ? (
          <button
            type="button"
            className={`${ui.btn} ${ui.btnPrimary}`}
            disabled={busy}
            onClick={activate}
          >
            {busy ? "Activando..." : "Activar"}
          </button>
        ) : (
          <button
            type="button"
            className={`${ui.btn} ${ui.btnPrimary}`}
            onClick={() => navigate("/ajustes")}
          >
            Ver cómo activarlas
          </button>
        )}
        <button
          type="button"
          className={`${ui.btn} ${ui.btnOutline}`}
          disabled={busy}
          onClick={close}
        >
          Ahora no
        </button>
      </div>
    </section>
  );
}