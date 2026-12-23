import { Link } from "react-router";
import { Pill } from "lucide-react";
import { getTokenPayload } from "../../Auth/token";
import { DASHBOARD_REFRESH, useApi } from "../../Hooks/useApi";
import { pickActiveGroup } from "../../Utils/ActiveGroup";
import type { MyGroup } from "../../Utils/GroupTypes";
import { getCurrentTreatments } from "../../Utils/Treatments";
import type { Treatment } from "../../Utils/TreatmentTypes";
import ui from "../../Pages/Dashboard.module.css";

function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <p role="alert" className={ui.lead}>
      {message}{" "}
      <button type="button" className={`${ui.btn} ${ui.btnOutline}`} onClick={onRetry}>
        Reintentar
      </button>
    </p>
  );
}

function CurrentTreatments({ groupId, personId }: { groupId: string; personId: string }) {
  const { data, loading, error, reload } = useApi<Treatment[]>(
    `/groups/${groupId}/people/${personId}/treatments`,
    { refreshEvery: DASHBOARD_REFRESH },
  );

  if (loading) return <p className={ui.lead}>Cargando tu medicación...</p>;
  if (error) return <LoadError message={error} onRetry={reload} />;

  const current = getCurrentTreatments(data ?? []);
  if (current.length === 0) {
    return <p className={ui.lead}>No tenés medicación indicada para hoy.</p>;
  }

  return (
    <ul className={ui.list}>
      {current.map((t) => (
        <li key={t._id} className={ui.row}>
          <span className={`${ui.circle} ${ui.tCream}`} aria-hidden="true">
            <Pill size={22} />
          </span>
          <div className={ui.rowText}>
            <strong>
              {t.name} · {t.dose}
            </strong>
            <span>{t.instructions}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

// Medicación vigente del adulto mayor que inició sesión
export default function MyMedicationCard() {
  const user = getTokenPayload();
  const { data: groups, loading, error, reload } = useApi<MyGroup[]>("/groups", {
    refreshEvery: DASHBOARD_REFRESH,
  });
  const active = groups ? pickActiveGroup(groups) : null;

  return (
    <section
      className={`${ui.card} ${ui.cardCream} ${ui.cardCol} ${ui.span7}`}
      aria-labelledby="meds-title"
    >
      <h2 id="meds-title" className={ui.cardTitle}>
        <Pill size={26} aria-hidden="true" /> Tus medicamentos
      </h2>

      {loading && <p className={ui.lead}>Cargando tu medicación...</p>}
      {error && <LoadError message={error} onRetry={reload} />}
      {groups && !active && (
        <p className={ui.lead}>Sumate a un grupo para registrar tu medicación.</p>
      )}
      {active && user && (
        <CurrentTreatments groupId={active._id} personId={user.id} />
      )}

      {active && (
        <Link to="/medicacion" className={`${ui.btn} ${ui.btnPrimary} ${ui.btnBlock}`}>
          Ver mi medicación
        </Link>
      )}
    </section>
  );
}
