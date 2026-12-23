import { Pill } from "lucide-react";
import { DASHBOARD_REFRESH, useApi } from "../../Hooks/useApi";
import type { Person } from "../../Utils/GroupTypes";
import { getCurrentTreatments } from "../../Utils/Treatments";
import type { Treatment } from "../../Utils/TreatmentTypes";
import ui from "../../Pages/Dashboard.module.css";

type Props = { groupId: string; person: Person };

// "1 comprimido · 08:00, 20:00", o solo la dosis si no tiene horarios cargados
const formatDetail = (treatment: Treatment) =>
  [treatment.dose, treatment.times?.join(", ")].filter(Boolean).join(" · ");

// Medicación vigente de una persona. Si no autorizó verla, el backend responde
// 403 y se muestra su mensaje
export default function PersonMedication({ groupId, person }: Props) {
  const { data, loading, error } = useApi<Treatment[]>(
    `/groups/${groupId}/people/${person.userId}/treatments`,
    { refreshEvery: DASHBOARD_REFRESH },
  );
  const current = getCurrentTreatments(data ?? []);

  if (loading) return <p className={ui.lead}>Cargando medicación...</p>;
  if (error) return <p className={ui.lead}>{error}.</p>;
  if (current.length === 0) {
    return <p className={ui.lead}>No tiene medicación indicada para hoy.</p>;
  }

  return (
    <ul className={ui.list}>
      {current.map((t) => (
        <li key={t._id} className={ui.row}>
          <span className={`${ui.circle} ${ui.tCream}`} aria-hidden="true">
            <Pill size={22} />
          </span>
          <div className={ui.rowText}>
            <strong>{t.name}</strong>
            <span>{formatDetail(t)}</span>
            <span>{t.instructions}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
