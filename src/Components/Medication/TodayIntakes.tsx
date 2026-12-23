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
    status: "PENDING" | "CONFIRMED" | "OVERDUE" | "SKIPPED";
    snoozedUntil?: string;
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
    const [notice, setNotice] = useState<string | null>(null);
    const pending = intakes.data?.filter((i) => i.status !== "CONFIRMED" && i.status !== "SKIPPED") ?? [];
    const [toSkip, setToSkip] = useState<string | null>(null);

    const handleConfirm = async (intake: Intake) => {
        setSaving(true);
        setConfirmError(null);
        setNotice(null);
        try {
            await patchJson(`/intakes/${intake._id}/confirm`);
            setNotice(`¡Muy bien! Anotamos que tomaste ${intake.name} a las ${formatTime(new Date().toISOString())}.`);
        } catch (error) {
            setConfirmError(error instanceof Error ? error.message : "No se pudo confirmar");
        } finally {
            setSaving(false);
            intakes.reload();
        }
    };

    const handleAction = async (intake: Intake, action: "postpone" | "skip") => {
        setSaving(true);
        setConfirmError(null);
        setNotice(null);
        try {
            await patchJson(`/intakes/${intake._id}/${action}`, action === "postpone" ? { minutes: 30 } : undefined);
            setNotice(
                action === "postpone"
                    ? `Pospusimos el aviso de ${intake.name} 30 minutos.`
                    : `Anotamos que omitiste ${intake.name}.`,
            );
        } catch (error) {
            setConfirmError(error instanceof Error ? error.message : "No se pudo guardar");
        } finally {
            setSaving(false);
            setToSkip(null);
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
                    <span className={`${ui.pill} ${pending.length ? ui.pillWine : ui.pillGreen}`}>
                        {pending.length === 0
                            ? "Al día"
                            : `${pending.length} pendiente${pending.length > 1 ? "s" : ""}`}
                    </span>
                )}
            </div>

            {intakes.loading && <p className={ui.lead}>Cargando tus tomas...</p>}
            {intakes.error && <p role="alert" className={ui.lead}>{intakes.error}</p>}
            {confirmError && <p role="alert" className={ui.lead}>{confirmError}</p>}
            <p role="status" className={ui.lead}>{notice}</p>
            {intakes.data?.length === 0 && <p className={ui.lead}>No tenés tomas para hoy.</p>}
            {intakes.data && intakes.data.length > 0 && pending.length === 0 && (
                <p className={ui.lead}>No te quedan tomas pendientes hoy.</p>
            )}

            {pending.map((intake) => (
                <div key={intake._id} className={`${ui.row} ${ui.rowBoxed}`}>
                    <span className={`${ui.circle} ${ui.circleLg} ${ui.tCream}`} aria-hidden="true">
                        <Pill size={30} />
                    </span>
                    <div className={ui.rowText}>
                        <strong>{intake.name}</strong>
                        <span>{formatTime(intake.scheduledAt)} · {intake.dose}</span>
                        {intake.snoozedUntil && <span>Pospuesta hasta las {formatTime(intake.snoozedUntil)}</span>}
                    </div>
                    <button
                        type="button"
                        className={`${ui.btn} ${ui.btnPrimary}`}
                        aria-label={`Ya lo tomé: ${intake.name}`}
                        disabled={saving}
                        onClick={() => handleConfirm(intake)}
                    >
                        <Check size={20} aria-hidden="true" /> Ya lo tomé
                    </button>
                    <button
                        type="button"
                        className={`${ui.btn} ${ui.btnOutline}`}
                        aria-label={`Posponer 30 minutos: ${intake.name}`}
                        disabled={saving}
                        onClick={() => handleAction(intake, "postpone")}
                    >
                        Posponer 30 min
                    </button>
                    <button
                        type="button"
                        className={`${ui.btn} ${ui.btnOutline}`}
                        aria-label={`${toSkip === intake._id ? "Confirmar que omito" : "Omitir"}: ${intake.name}`}
                        disabled={saving}
                        onClick={() =>
                            toSkip === intake._id ? handleAction(intake, "skip") : setToSkip(intake._id)
                        }
                    >
                        {toSkip === intake._id ? "Sí, omitir" : "Omitir"}
                    </button>
                </div>
            ))}
        </section>
    );
}