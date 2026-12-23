import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { CheckCheck, History } from "lucide-react";
import { patchJson } from "../../Auth/Request";
import { useApi } from "../../Hooks/useApi";
import NotificationList, { type NotificationsData } from "./NotificationList";
import ui from "../../Pages/Group.module.css";

export default function NotificationsHistory() {
  const { hash, key } = useLocation();
  const sectionRef = useRef<HTMLElement>(null);
  const { data, loading, error, reload } = useApi<NotificationsData>("/notifications");
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // "Ver todas", en la campana, lleva directo a esta tarjeta
  useEffect(() => {
    if (hash === "#avisos" && !loading) {
      sectionRef.current?.scrollIntoView();
    }
  }, [hash, key, loading]);

  const markAllRead = async () => {
    setBusy(true);
    setSaveError(null);
    try {
      await patchJson("/notifications/read");
      reload();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "No se pudieron marcar como leídas");
    }
    setBusy(false);
  };

  return (
    <section
      ref={sectionRef}
      id="avisos"
      className={ui.card}
      style={{ scrollMarginTop: "6rem" }} // para que la barra de arriba no tape el título
      aria-labelledby="avisos-title"
    >
      <div className={ui.cardHeader}>
        <h2 id="avisos-title" className={ui.cardTitle}>
          <History size={26} aria-hidden="true" /> Historial de notificaciones
        </h2>
        {data && data.unread > 0 && (
          <button
            type="button"
            className={`${ui.btn} ${ui.btnOutline}`}
            disabled={busy}
            onClick={markAllRead}
          >
            <CheckCheck size={20} aria-hidden="true" /> Marcar como leídas
          </button>
        )}
      </div>

      {loading && <p className={ui.muted}>Cargando...</p>}
      {(error ?? saveError) && (
        <p className={ui.formError} role="alert">
          {error ?? saveError}
        </p>
      )}
      {data?.notifications.length === 0 && (
        <p className={ui.muted}>Todavía no tenés avisos.</p>
      )}
      {data && data.notifications.length > 0 && (
        <>
          <p className={ui.cardText}>Tus últimos avisos. Se borran solos a los 30 días.</p>
          <NotificationList notifications={data.notifications} />
        </>
      )}
    </section>
  );
}