import { useState } from "react";
import { Check, Footprints, Siren } from "lucide-react";
import { patchJson } from "../../Auth/Request";
import { getTokenPayload } from "../../Auth/token";
import { useApi } from "../../Hooks/useApi";
import { ALERTS_REFRESH, type AlertStatus, type HelpAlert } from "../../Utils/AlertTypes";
import { formatDateTime } from "../../Utils/GroupLabels";
import ui from "../../Pages/Group.module.css";

const STATUS: Record<AlertStatus, { label: string; pill: string }> = {
  OPEN: { label: "Sin atender", pill: ui.pillWine },
  ACKNOWLEDGED: { label: "En camino", pill: ui.pillGreen },
  RESOLVED: { label: "Resuelta", pill: ui.pillMuted },
};

export default function AlertsList() {
  const user = getTokenPayload();
  const isContact = user?.role !== "OLDER-ADULT";
  const { data, loading, error, reload } = useApi<HelpAlert[]>("/alerts", {
    refreshEvery: ALERTS_REFRESH,
  });
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const change = async (id: string, action: "acknowledge" | "resolve") => {
    setBusy(true);
    setActionError(null);
    try {
      await patchJson(`/alerts/${id}/${action}`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "No se pudo actualizar la alerta");
    }
    reload();
    setBusy(false);
  };

  return (
    <section className={ui.card} aria-labelledby="alerts-title">
      <h2 id="alerts-title" className={ui.cardTitle}>
        <Siren size={26} aria-hidden="true" /> Pedidos de ayuda
      </h2>

      {loading && <p className={ui.muted}>Cargando...</p>}
      {(error ?? actionError) && (
        <p className={ui.formError} role="alert">
          {error ?? actionError}
        </p>
      )}
      {data?.length === 0 && <p className={ui.muted}>No hay pedidos de ayuda.</p>}

      <ul className={ui.list} aria-live="polite">
        {data?.map((alert) => (
          <li
            key={alert._id}
            className={`${ui.item} ${alert.status === "RESOLVED" ? "" : ui.itemActive}`}
          >
            <div className={ui.row}>
              <div className={ui.rowText}>
                <strong>
                  {isContact ? `${alert.person?.name ?? "Alguien"} necesita ayuda` : "Pediste ayuda"}
                </strong>
                <span>{formatDateTime(alert.createdAt)}</span>
                {!isContact && (
                  <span>
                    {alert.recipients.length > 0
                      ? `Avisamos a: ${alert.recipients.map((r) => r.name).join(", ")}`
                      : "No tenías contactos elegidos"}
                  </span>
                )}
                {alert.acknowledgedAt && (
                  <span>
                    {alert.acknowledgedBy?.name ?? "Un contacto"} está yendo ·{" "}
                    {formatDateTime(alert.acknowledgedAt)}
                  </span>
                )}
                {alert.resolvedAt && (
                  <span>
                    Resuelta por {alert.resolvedBy?.name ?? "un contacto"} ·{" "}
                    {formatDateTime(alert.resolvedAt)}
                  </span>
                )}
              </div>
              <span className={`${ui.pill} ${STATUS[alert.status].pill}`}>
                {STATUS[alert.status].label}
              </span>
            </div>

            {isContact && alert.status === "OPEN" && (
              <div className={ui.actions}>
                <button
                  type="button"
                  className={`${ui.btn} ${ui.btnPrimary}`}
                  disabled={busy}
                  onClick={() => change(alert._id, "acknowledge")}
                >
                  <Footprints size={20} aria-hidden="true" /> Estoy yendo
                </button>
              </div>
            )}
            {isContact && alert.status === "ACKNOWLEDGED" && (
              <div className={ui.actions}>
                <button
                  type="button"
                  className={`${ui.btn} ${ui.btnPrimary}`}
                  disabled={busy}
                  onClick={() => change(alert._id, "resolve")}
                >
                  <Check size={20} aria-hidden="true" /> Resuelta
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}