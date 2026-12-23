import { useState } from "react";
import { Check, Pill } from "lucide-react";
import { patchJson } from "../../Auth/Request";
import { DASHBOARD_REFRESH, useApi } from "../../Hooks/useApi";
import type { Person } from "../../Utils/GroupTypes";
import { getCurrentTreatments } from "../../Utils/Treatments";
import type { Treatment } from "../../Utils/TreatmentTypes";
import ui from "../../Pages/Dashboard.module.css";

type Props = {
  groupId: string;
  person: Person;
};

type Intake = {
  _id: string;
  treatment: string;
  name: string;
  scheduledAt: string;
  status: "PENDING" | "CONFIRMED" | "OVERDUE" | "SKIPPED";
  confirmedAt?: string;
  confirmedBy?: { _id: string; name: string; lastname: string } | null;
};

const formatTime = (date: string) =>
  new Date(date).toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

const getStatusText = (intake: Intake) => {
  if (intake.status === "SKIPPED") return "Omitida";
  if (intake.status === "OVERDUE") return "Sin confirmar";
  if (intake.status === "PENDING") return "Pendiente";
  const time = intake.confirmedAt ? ` a las ${formatTime(intake.confirmedAt)}` : "";
  const author = intake.confirmedBy
    ? ` por ${intake.confirmedBy.name} ${intake.confirmedBy.lastname}`
    : "";
  return `Registrada${author}${time}`;
};

export default function PersonMedication({ groupId, person }: Props) {
  const personPath = `/groups/${groupId}/people/${person.userId}`;
  const { data, loading, error } = useApi<Treatment[]>(`${personPath}/treatments`, {
    refreshEvery: DASHBOARD_REFRESH,
  });
  const intakes = useApi<Intake[]>(`${personPath}/intakes/today`, {
    refreshEvery: DASHBOARD_REFRESH,
  });
  const [toConfirm, setToConfirm] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const treatments = getCurrentTreatments(data ?? []);

  const handleConfirm = async (intake: Intake) => {
    setSaving(true);
    setNotice(null);
    setSaveError(null);
    try {
      await patchJson(`${personPath}/intakes/${intake._id}/confirm`);
      setNotice(`Registramos la toma de ${intake.name} de ${person.name}.`);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "No se pudo registrar la toma");
    } finally {
      setSaving(false);
      setToConfirm(null);
      intakes.reload();
    }
  };

  if (error) return <p className={ui.lead}>{error}.</p>;
  if (loading) return <p className={ui.lead}>Cargando medicación...</p>;
  if (treatments.length === 0) {
    return <p className={ui.lead}>No tiene medicación indicada para hoy.</p>;
  }

  return (
    <>
      <p role="status" className={ui.lead}>{notice}</p>
      {saveError && <p role="alert" className={ui.lead}>{saveError}</p>}
      {intakes.error && <p role="alert" className={ui.lead}>{intakes.error}</p>}

      <ul className={ui.list}>
        {treatments.map((treatment) => {
          const todayIntakes = intakes.data?.filter((i) => i.treatment === treatment._id) ?? [];

          return (
            <li key={treatment._id} className={ui.stack}>
              <div className={ui.row}>
                <span className={`${ui.circle} ${ui.tCream}`} aria-hidden="true">
                  <Pill size={22} />
                </span>
                <div className={ui.rowText}>
                  <strong>
                    {treatment.name} · {treatment.dose}
                  </strong>
                  {todayIntakes.length === 0 && treatment.times && treatment.times.length > 0 && (
                    <span>Horarios: {treatment.times.join(", ")}</span>
                  )}
                  <span>{treatment.instructions}</span>
                </div>
              </div>

              {todayIntakes.map((intake) => {
                const isOpen = intake.status === "PENDING" || intake.status === "OVERDUE";
                const isAsking = toConfirm === intake._id;
                const time = formatTime(intake.scheduledAt);

                return (
                  <div key={intake._id} className={`${ui.row} ${ui.rowBoxed}`}>
                    <div className={ui.rowText}>
                      <strong>{time}</strong>
                      <span>{getStatusText(intake)}</span>
                    </div>
                    {isOpen && (
                      <button
                        type="button"
                        className={`${ui.btn} ${isAsking ? ui.btnPrimary : ui.btnOutline}`}
                        aria-label={`${isAsking ? "Sí, la tomó" : "Registrar toma"}: ${intake.name} de las ${time}, ${person.name}`}
                        disabled={saving}
                        onClick={() =>
                          isAsking ? handleConfirm(intake) : setToConfirm(intake._id)
                        }
                      >
                        <Check size={20} aria-hidden="true" />{" "}
                        {isAsking ? "Sí, la tomó" : "Registrar toma"}
                      </button>
                    )}
                    {isAsking && (
                      <button
                        type="button"
                        className={`${ui.btn} ${ui.btnOutline}`}
                        disabled={saving}
                        onClick={() => setToConfirm(null)}
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                );
              })}
            </li>
          );
        })}
      </ul>
    </>
  );
}