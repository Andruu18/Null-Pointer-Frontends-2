import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Pencil, Trash2 } from "lucide-react";
import AppLayout from "../../Components/AppLayout/AppLayout";
import { getTokenPayload } from "../../Auth/token";
import { deleteJson, patchJson, postJson } from "../../Auth/Request";
import { DASHBOARD_REFRESH, useApi } from "../../Hooks/useApi";
import type { MyGroup } from "../../Utils/GroupTypes";
import type { Treatment } from "../../Utils/TreatmentTypes";
import { pickActiveGroup } from "../../Utils/ActiveGroup";
import { getNav, getNavLabel } from "../../Utils/Navigation";
import ui from "../Group.module.css";

type Person = { userId: string; name: string; lastname: string };

type TreatmentForm = {
    name: string;
    dose: string;
    instructions: string;
    times: string;
    days: string[];
    startDate: string;
    endDate: string;
};
const DAYS = [
    { value: "1", label: "Lunes" },
    { value: "2", label: "Martes" },
    { value: "3", label: "Miércoles" },
    { value: "4", label: "Jueves" },
    { value: "5", label: "Viernes" },
    { value: "6", label: "Sábado" },
    { value: "0", label: "Domingo" },
];
const ALL_DAYS = DAYS.map((d) => d.value);

const EMPTY_FORM: TreatmentForm = {
    name: "",
    dose: "",
    instructions: "",
    times: "",
    days: ALL_DAYS,
    startDate: "",
    endDate: "",
};

const FIELDS = [
    { name: "name", label: "Medicamento", type: "text", required: "Escribí el nombre" },
    { name: "dose", label: "Dosis indicada", type: "text", required: "Escribí la dosis" },
    { name: "instructions", label: "Instrucciones", type: "text", required: "Escribí las instrucciones" },
    { name: "times", label: "Horarios (ej. 08:00, 20:00)", type: "text", required: "Escribí al menos un horario" },
    { name: "startDate", label: "Fecha de inicio", type: "date", required: "Elegí la fecha de inicio" },
    { name: "endDate", label: "Fecha de fin (opcional)", type: "date", required: false },
] as const;

const parseTimes = (value: string) => value.split(",").map((t) => t.trim()).filter(Boolean);

const areValidTimes = (value: string) => {
    const times = parseTimes(value);
    if (new Set(times).size !== times.length) return "No repitas horarios";
    const valid = times.length >= 1 && times.length <= 6 && times.every((t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t));
    return valid || "Usá el formato 08:00, 20:00 (hasta 6)";
};

const formatDays = (days?: number[]) =>
    !days?.length || days.length === 7
        ? "Todos los días"
        : DAYS.filter((d) => days.includes(Number(d.value))).map((d) => d.label).join(", ");

const formatDate = (value: string) =>
    new Date(value).toLocaleDateString("es-AR", { timeZone: "UTC" });

type ConfirmProps = { name: string; onConfirm: () => void; onCancel: () => void };
function ConfirmDelete({ name, onConfirm, onCancel }: ConfirmProps) {
    const ref = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = ref.current;
        dialog?.showModal();
        return () => dialog?.close();
    }, []);

    return (
        <dialog
            ref={ref}
            className={ui.card}
            style={{ margin: "auto", width: "min(26rem, 90vw)" }}
            onCancel={(e) => {
                e.preventDefault();
                onCancel();
            }}
            aria-labelledby="delete-title"
        >
            <h2 id="delete-title" className={ui.cardTitle}>Finalizar tratamiento</h2>
            <p className={ui.cardText}>¿Finalizar "{name}"? No se generarán más tomas y el historial se conserva.</p>
            <div className={ui.actions}>
                <button type="button" className={`${ui.btn} ${ui.btnOutline}`} onClick={onCancel} autoFocus>
                    No, conservar
                </button>
                <button type="button" className={`${ui.btn} ${ui.btnDanger}`} onClick={onConfirm}>
                    Sí, finalizar
                </button>
            </div>
        </dialog>
    );
}

function Treatments({ groupId, personId }: { groupId: string; personId: string }) {
    const path = `/groups/${groupId}/people/${personId}/treatments`;
    const { data, loading, error, reload } = useApi<Treatment[]>(path, {
        refreshEvery: DASHBOARD_REFRESH,
    });
    const [serverError, setServerError] = useState<string | null>(null);
    const [saved, setSaved] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const [editing, setEditing] = useState<Treatment | null>(null);
    const [toDelete, setToDelete] = useState<Treatment | null>(null);
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<TreatmentForm>({ defaultValues: EMPTY_FORM });

    const startEdit = (treatment: Treatment) => {
        setEditing(treatment);
        setServerError(null);
        setSaved(false);
        reset({
            name: treatment.name,
            dose: treatment.dose,
            instructions: treatment.instructions,
            times: treatment.times?.join(", ") ?? "",
            days: treatment.days?.length ? treatment.days.map(String) : ALL_DAYS,
            startDate: treatment.startDate.slice(0, 10),
            endDate: treatment.endDate?.slice(0, 10) ?? "",
        });
        document.getElementById("new-title")?.scrollIntoView({ behavior: "smooth" });
    };

    const stopEdit = () => {
        setEditing(null);
        setServerError(null);
        reset(EMPTY_FORM);
    };

    const onSubmit = async (form: TreatmentForm) => {
        setServerError(null);
        setSaved(false);
        try {
            const body = {
                ...form,
                times: parseTimes(form.times),
                days: form.days.map(Number),
                endDate: form.endDate || undefined,
            };
            if (editing) await patchJson(`${path}/${editing._id}`, body);
            else await postJson(path, body);
            stopEdit();
            setSaved(true);
            reload();
        } catch (err) {
            setServerError(err instanceof Error ? err.message : "No se pudo guardar");
        }
    };

    const handleDelete = async (treatment: Treatment) => {
        setToDelete(null);
        setDeleteError(null);
        setSaved(false);
        try {
            await deleteJson(`${path}/${treatment._id}`);
            if (editing?._id === treatment._id) stopEdit();
            reload();
        } catch (err) {
            setDeleteError(err instanceof Error ? err.message : "No se pudo finalizar");
        }
    };

    return (
        <>
            <section className={ui.card} aria-labelledby="new-title">
                <h2 id="new-title" className={ui.cardTitle}>
                    {editing ? "Editar tratamiento" : "Registrar un tratamiento"}
                </h2>
                <p className={ui.success}>Cargá lo que indicó tu médico.</p>
                {editing && (
                    <p className={ui.muted}>Los cambios se aplican solo a las próximas tomas. Las anteriores se conservan.</p>
                )}

                <form className={ui.form} onSubmit={handleSubmit(onSubmit)} noValidate>
                    {FIELDS.map((field) => (
                        <div key={field.name} className={ui.field}>
                            <label htmlFor={field.name}>{field.label}</label>
                            <input
                                id={field.name}
                                type={field.type}
                                aria-invalid={errors[field.name] ? "true" : "false"}
                                {...register(field.name, { required: field.required, validate: field.name === "times" ? areValidTimes : undefined })}
                            />
                            {errors[field.name] && (
                                <p className={ui.fieldError} role="alert">{errors[field.name]?.message}</p>
                            )}
                        </div>
                    ))}

                    <fieldset className={ui.roleGroup}>
                        <legend>Días de la semana</legend>
                        {DAYS.map((day) => (
                            <label key={day.value} className={ui.roleOption}>
                                <input
                                    type="checkbox"
                                    value={day.value}
                                    {...register("days", {
                                        validate: (days) => days.length > 0 || "Elegí al menos un día",
                                    })}
                                />
                                <strong>{day.label}</strong>
                            </label>
                        ))}
                    </fieldset>
                    {errors.days && (
                        <p className={ui.fieldError} role="alert">{errors.days.message}</p>
                    )}

                    {serverError && <p className={ui.formError} role="alert">{serverError}</p>}
                    {saved && <p className={ui.success} role="status">Tratamiento guardado.</p>}

                    <button type="submit" className={`${ui.btn} ${ui.btnPrimary}`} disabled={isSubmitting}>
                        {isSubmitting ? "Guardando..." : editing ? "Guardar cambios" : "Guardar tratamiento"}
                    </button>
                    {editing && (
                        <button type="button" className={`${ui.btn} ${ui.btnOutline}`} onClick={stopEdit}>
                            Cancelar
                        </button>
                    )}
                </form>
            </section>

            <section className={ui.card} aria-labelledby="list-title">
                <h2 id="list-title" className={ui.cardTitle}>Tratamientos cargados</h2>
                {loading && <p className={ui.muted}>Cargando...</p>}
                {error && <p className={ui.formError} role="alert">{error}</p>}
                {deleteError && <p className={ui.formError} role="alert">{deleteError}</p>}
                {data?.length === 0 && <p className={ui.muted}>Todavía no hay tratamientos.</p>}
                <ul className={ui.list}>
                    {data?.map((t) => (
                        <li key={t._id} className={ui.item}>
                            <div className={ui.row}>
                                <div className={ui.rowText}>
                                    <strong>{t.name} · {t.dose}</strong>
                                    <span>{t.instructions}</span>
                                    {t.times && t.times.length > 0 && <span>Horarios: {t.times.join(", ")}</span>}
                                    <span>Días: {formatDays(t.days)}</span>
                                    <span>
                                        Desde el {formatDate(t.startDate)}
                                        {t.endDate && ` hasta el ${formatDate(t.endDate)}`}
                                    </span>
                                    {t.finishedAt && (
                                        <strong>Finalizado el {new Date(t.finishedAt).toLocaleDateString("es-AR")}</strong>
                                    )}
                                </div>
                                {!t.finishedAt && (
                                    <>
                                        <button
                                            type="button"
                                            className={`${ui.btn} ${ui.btnOutline}`}
                                            onClick={() => startEdit(t)}
                                            aria-label={`Editar ${t.name}`}
                                        >
                                            <Pencil size={20} aria-hidden="true" /> Editar
                                        </button>
                                        <button
                                            type="button"
                                            className={`${ui.btn} ${ui.btnDangerOutline}`}
                                            onClick={() => setToDelete(t)}
                                            aria-label={`Finalizar ${t.name}`}
                                        >
                                            <Trash2 size={20} aria-hidden="true" /> Finalizar
                                        </button>
                                    </>
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
            </section>

            {toDelete && (
                <ConfirmDelete
                    name={toDelete.name}
                    onConfirm={() => handleDelete(toDelete)}
                    onCancel={() => setToDelete(null)}
                />
            )}
        </>
    );
}

function CaregiverTreatments({ groupId }: { groupId: string }) {
    const { data: people, loading, error } = useApi<Person[]>(`/groups/${groupId}/people`);
    const [selected, setSelected] = useState("");
    const personId = selected || people?.[0]?.userId;

    if (loading) return <p className={ui.muted}>Cargando...</p>;
    if (error) return <p className={ui.formError} role="alert">{error}</p>;
    if (!personId) return <p className={ui.muted}>No hay adultos mayores en este grupo.</p>;

    return (
        <>
            <div className={ui.field}>
                <label htmlFor="person">Persona</label>
                <select id="person" value={personId} onChange={(e) => setSelected(e.target.value)}>
                    {people?.map((p) => (
                        <option key={p.userId} value={p.userId}>{p.name} {p.lastname}</option>
                    ))}
                </select>
            </div>
            <Treatments key={personId} groupId={groupId} personId={personId} />
        </>
    );
}

export default function Medication() {
    const user = getTokenPayload();
    const { data: groups, loading, error } = useApi<MyGroup[]>("/groups");
    const active = groups ? pickActiveGroup(groups) : null;

    return (
        <AppLayout nav={getNav(user?.role)} navLabel={getNavLabel(user?.role)}>
            <header className={ui.pageHeader}>
                <div className={ui.titleRow}>
                    <h1>Medicación</h1>
                </div>
                {active && <p className={ui.lead}>Grupo: {active.name}</p>}
            </header>

            {loading && <p className={ui.muted}>Cargando...</p>}
            {error && <p className={ui.formError} role="alert">{error}</p>}
            {groups && !active && (
                <p className={ui.muted}>Primero tenés que sumarte a un grupo.</p>
            )}

            {active && user && user.role === "OLDER-ADULT" && (
                <Treatments key={active._id} groupId={active._id} personId={user.id} />
            )}
            {active && user?.role === "CAREGIVER" && (
                <CaregiverTreatments key={active._id} groupId={active._id} />
            )}
        </AppLayout>
    );
}