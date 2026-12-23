import { useState } from "react";
import { Check, Pill } from "lucide-react";
import { patchJson } from "../../Auth/Request";
import { DASHBOARD_REFRESH, useApi } from "../../Hooks/useApi";
import ui from "../../Pages/Dashboard.module.css";

type Intake = {
    _id: string;
    name: string;
    dose: string;
    scheduledAt: string;
    status: "PENDING" | "CONFIRMED" | "OVERDUE";
    confirmedAt?: string;
};

const formatTime = (date: string) =>
    new Date(date).toLocaleTimeString("es-AR", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    });

export default function TodayIntakes() {
    const intakes = useApi<Intake[]>("/intakes/today", { refreshEvery: DASHBOARD_REFRESH });
    const [saving, setSaving] = useState(false);
    const [confirmError, setConfirmError] = useState<string | null>(null);
    const pending = intakes.data?.filter((i) => i.status !== "CONFIRMED").length ?? 0;

    const handleConfirm = async (intake: Intake) => {
        setSaving(true);
        setConfirmError(null);
        try {
            await patchJson(`/intakes/${intake._id}/confirm`);
        } catch (error) {
            setConfirmError(error instanceof Error ? error.message : "No se pudo confirmar");
        } finally {
            setSaving(false);
            intakes.reload();
        }
    };

    return (
        <section
            className={`${ui.card} ${ui.cardCream} ${ui.cardCol} ${ui.span7}`}
            aria-labelledby="meds-title"
        >
            <div className={ui.cardHeader}>
                <h2 id="meds-title" className={ui.cardTitle}>
                    <Pill size={26} aria-hidden="true" /> Tus medicamentos
                </h2>
                {intakes.data && intakes.data.length > 0 && (
                    <span role="status" className={`${ui.pill} ${pending ? ui.pillWine : ui.pillGreen}`}>
                        {pending === 0 ? "Al día" : `${pending} pendiente${pending > 1 ? "s" : ""}`}
                    </span>
                )}
            </div>

            {intakes.loading && <p className={ui.lead}>Cargando tus tomas...</p>}
            {intakes.error && <p role="alert" className={ui.lead}>{intakes.error}</p>}
            {confirmError && <p role="alert" className={ui.lead}>{confirmError}</p>}
            {intakes.data?.length === 0 && <p className={ui.lead}>No tenés tomas para hoy.</p>}

            {intakes.data?.map((intake) => (
                <div key={intake._id} className={`${ui.row} ${ui.rowBoxed}`}>
                    <span className={`${ui.circle} ${ui.circleLg} ${ui.tCream}`} aria-hidden="true">
                        <Pill size={30} />
                    </span>
                    <div className={ui.rowText}>
                        <strong>{intake.name}</strong>
                        <span>{formatTime(intake.scheduledAt)} · {intake.dose}</span>
                    </div>
                    {intake.status === "CONFIRMED" ? (
                        <span className={`${ui.pill} ${ui.pillGreen}`}>
                            <Check size={18} aria-hidden="true" /> Tomado
                            {intake.confirmedAt && ` a las ${formatTime(intake.confirmedAt)}`}
                        </span>
                    ) : (
                        <button
                            type="button"
                            className={`${ui.btn} ${ui.btnPrimary}`}
                            aria-label={`Ya lo tomé: ${intake.name}`}
                            disabled={saving}
                            onClick={() => handleConfirm(intake)}
                        >
                            <Check size={20} aria-hidden="true" /> Ya lo tomé
                        </button>
                    )}
                </div>
            ))}
        </section>
    );
}