import { useEffect, useId, useState } from "react";
import { Bell, BellOff } from "lucide-react";
import { postJson } from "../../Auth/Request";
import {
  getPushStatus,
  subscribeToPush,
  unsubscribeFromPush,
  type PushStatus,
} from "../../Utils/Push";
import ui from "../../Pages/Group.module.css";

const STATUS_TEXT: Record<PushStatus, string> = {
  on: "Están activadas en este dispositivo. Te avisamos aunque no tengas Cerca abierta.",
  off: "Activalas para recibir avisos aunque no tengas Cerca abierta.",
  denied:
    "Están bloqueadas. Abrí los permisos de este sitio en tu navegador, permití las notificaciones y volvé a cargar la página.",
  ios: "En iPhone o iPad, primero agregá Cerca a tu pantalla de inicio: tocá Compartir y después “Agregar a inicio”. Abrí Cerca desde ese ícono y volvé a esta pantalla.",
  unsupported: "Este navegador no permite notificaciones. Probá con Chrome, Edge o Firefox.",
};

export default function NotificationsCard() {
  const titleId = useId();
  const [status, setStatus] = useState<PushStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getPushStatus()
      .then(setStatus)
      .catch(() => setStatus("unsupported"));
  }, []);

  const run = async (action: () => Promise<unknown>, success: string) => {
    setBusy(true);
    setNotice(null);
    setError(null);
    try {
      await action();
      setNotice(success);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo completar la acción");
    }
    setStatus(await getPushStatus().catch(() => "unsupported" as const));
    setBusy(false);
  };

  return (
    <section className={ui.card} aria-labelledby={titleId}>
      <h2 id={titleId} className={ui.cardTitle}>
        <Bell size={26} aria-hidden="true" /> Notificaciones
      </h2>
      <p className={ui.cardText}>{status ? STATUS_TEXT[status] : "Cargando..."}</p>

      <div aria-live="polite">{notice && <p className={ui.success}>{notice}</p>}</div>
      {error && (
        <div className={ui.formError} role="alert">
          {error}
        </div>
      )}

      {status === "off" && (
        <div className={ui.actions}>
          <button
            type="button"
            className={`${ui.btn} ${ui.btnPrimary}`}
            disabled={busy}
            onClick={() => run(subscribeToPush, "Listo, las notificaciones están activadas.")}
          >
            <Bell size={20} aria-hidden="true" />
            {busy ? "Activando..." : "Activar notificaciones"}
          </button>
        </div>
      )}

      {status === "on" && (
        <div className={ui.actions}>
          <button
            type="button"
            className={`${ui.btn} ${ui.btnPrimary}`}
            disabled={busy}
            onClick={() =>
              run(() => postJson("/push/test"), "Te enviamos una notificación de prueba.")
            }
          >
            Enviar una prueba
          </button>
          <button
            type="button"
            className={`${ui.btn} ${ui.btnOutline}`}
            disabled={busy}
            onClick={() => run(unsubscribeFromPush, "Desactivaste las notificaciones.")}
          >
            <BellOff size={20} aria-hidden="true" /> Desactivar
          </button>
        </div>
      )}
    </section>
  );
}