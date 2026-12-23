import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Ban, Pencil } from "lucide-react";
import AppLayout from "../../Components/AppLayout/AppLayout";
import { getTokenPayload } from "../../Auth/token";
import { patchJson, postJson } from "../../Auth/Request";
import { useApi } from "../../Hooks/useApi";
import { pickActiveGroup } from "../../Utils/ActiveGroup";
import type { MyGroup, Person } from "../../Utils/GroupTypes";
import { getNav, getNavLabel } from "../../Utils/Navigation";
import ui from "../Group.module.css";

type Recurrence = "NONE" | "DAILY" | "WEEKLY";

type Activity = {
    _id: string;
    title: string;
    date: string;
    description?: string;
    place?: string;
    notes?: string;
    reminderMinutes?: number;
    recurrence: Recurrence;
    status: "PENDING" | "COMPLETED" | "CANCELLED";
};

type ActivityForm = {
    title: string;
    day: string;
    time: string;
    place: string;
    description: string;
    notes: string;
    reminderMinutes: string;
    recurrence: Recurrence;
};

const EMPTY_FORM: ActivityForm = {
    title: "",
    day: "",
    time: "",
    place: "",
    description: "",
    notes: "",
    reminderMinutes: "60",
    recurrence: "NONE",
};

const TEXT_FIELDS = [
    { name: "title", label: "Título", type: "text", required: "Escribí el título" },
    { name: "day", label: "Fecha", type: "date", required: "Elegí la fecha" },
    { name: "time", label: "Hora", type: "time", required: "Elegí la hora" },
    { name: "place", label: "Lugar (opcional)", type: "text", required: false },
    { name: "description", label: "Descripción (opcional)", type: "text", required: false },
    { name: "notes", label: "Observaciones (opcional)", type: "text", required: false },
] as const;

const REMINDERS = [
    { value: "0", label: "Sin aviso" },
    { value: "15", label: "15 minutos antes" },
    { value: "60", label: "1 hora antes" },
    { value: "180", label: "3 horas antes" },
    { value: "1440", label: "1 día antes" },
];

const RECURRENCES = [
    { value: "NONE", label: "No se repite" },
    { value: "DAILY", label: "Todos los días" },
    { value: "WEEKLY", label: "Todas las semanas" },
];

const STATUS_LABELS = {
    PENDING: "Pendiente",
    COMPLETED: "Hecha",
    CANCELLED: "Cancelada",
};

const formatDate = (value: string) =>
    new Date(value).toLocaleString("es-AR", {
        day: "numeric",
        month: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    });

type ConfirmProps = { title: string; onConfirm: () => void; onClose: () => void };

function ConfirmCancel({ title, onConfirm, onClose }: ConfirmProps) {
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
                onClose();
            }}
            aria-labelledby="cancel-title"
        >
            <h2 id="cancel-title" className={ui.cardTitle}>Cancelar actividad</h2>
            <p className={ui.cardText}>¿Cancelar "{title}"? Lo anterior queda en el historial.</p>
            <div className={ui.actions}>
                <button type="button" className={`${ui.btn} ${ui.btnOutline}`} onClick={onClose} autoFocus>
                    No, conservar
                </button>
                <button type="button" className={`${ui.btn} ${ui.btnDanger}`} onClick={onConfirm}>
                    Sí, cancelar
                </button>
            </div>
        </dialog>
    );
}

function Activities({ groupId, personId }: { groupId: string; personId: string }) {
    const path = `/groups/${groupId}/people/${personId}/activities`;
    const { data, loading, error, reload } = useApi<Activity[]>(path);
    const [editing, setEditing] = useState<Activity | null>(null);
    const [toCancel, setToCancel] = useState<Activity | null>(null);
    const [serverError, setServerError] = useState<string | null>(null);
    const [saved, setSaved] = useState(false);
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<ActivityForm>({ defaultValues: EMPTY_FORM });

    const startEdit = (activity: Activity) => {
        const date = new Date(activity.date);
        setEditing(activity);
        setServerError(null);
        setSaved(false);
        reset({
            title: activity.title,
            day: date.toLocaleDateString("en-CA"),
            time: date.toTimeString().slice(0, 5),
            place: activity.place ?? "",
            description: activity.description ?? "",
            notes: activity.notes ?? "",
            reminderMinutes: String(activity.reminderMinutes ?? 60),
            recurrence: activity.recurrence,
        });
        document.getElementById("form-title")?.scrollIntoView({ behavior: "smooth" });
    };

    const stopEdit = () => {
        setEditing(null);
        setServerError(null);
        reset(EMPTY_FORM);
    };

    const onSubmit = async ({ day, time, reminderMinutes, ...form }: ActivityForm) => {
        setServerError(null);
        setSaved(false);
        try {
            const body = {
                ...form,
                date: new Date(`${day}T${time}`).toISOString(),
                reminderMinutes: Number(reminderMinutes),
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

    const handleCancel = async (activity: Activity) => {
        setToCancel(null);
        setServerError(null);
        setSaved(false);
        try {
            await patchJson(`${path}/${activity._id}/cancel`);
            if (editing?._id === activity._id) stopEdit();
            reload();
        } catch (err) {
            setServerError(err instanceof Error ? err.message : "No se pudo cancelar");
        }
    };
    if (error) return <p className={ui.formError} role="alert">{error}</p>;

    return (
        <>
            <section className={ui.card} aria-labelledby="form-title">
                <h2 id="form-title" className={ui.cardTitle}>
                    {editing ? "Editar actividad" : "Nueva actividad"}
                </h2>

                <form className={ui.form} onSubmit={handleSubmit(onSubmit)} noValidate>
                    {TEXT_FIELDS.map((field) => (
                        <div key={field.name} className={ui.field}>
                            <label htmlFor={field.name}>{field.label}</label>
                            <input
                                id={field.name}
                                type={field.type}
                                aria-invalid={errors[field.name] ? "true" : "false"}
                                {...register(field.name, { required: field.required })}
                            />
                            {errors[field.name] && (
                                <p className={ui.fieldError} role="alert">{errors[field.name]?.message}</p>
                            )}
                        </div>
                    ))}

                    <div className={ui.field}>
                        <label htmlFor="recurrence">Repetición</label>
                        <select id="recurrence" {...register("recurrence")}>
                            {RECURRENCES.map((o) => (
                                <option key={o.value} value={o.value}>{o.label}</option>
                            ))}
                        </select>
                    </div>

                    <div className={ui.field}>
                        <label htmlFor="reminderMinutes">Aviso</label>
                        <select id="reminderMinutes" {...register("reminderMinutes")}>
                            {REMINDERS.map((o) => (
                                <option key={o.value} value={o.value}>{o.label}</option>
                            ))}
                        </select>
                    </div>

                    {serverError && <p className={ui.formError} role="alert">{serverError}</p>}
                    {saved && <p className={ui.success} role="status">Actividad guardada.</p>}

                    <button type="submit" className={`${ui.btn} ${ui.btnPrimary}`} disabled={isSubmitting}>
                        {isSubmitting ? "Guardando..." : editing ? "Guardar cambios" : "Guardar actividad"}
                    </button>
                    {editing && (
                        <button type="button" className={`${ui.btn} ${ui.btnOutline}`} onClick={stopEdit}>
                            Dejar de editar
                        </button>
                    )}
                </form>
            </section>

            <section className={ui.card} aria-labelledby="list-title">
                <h2 id="list-title" className={ui.cardTitle}>Actividades cargadas</h2>
                {loading && <p className={ui.muted}>Cargando...</p>}
                {data?.length === 0 && <p className={ui.muted}>Todavía no hay actividades.</p>}
                <ul className={ui.list}>
                    {data?.map((a) => (
                        <li key={a._id} className={ui.item}>
                            <div className={ui.row}>
                                <div className={ui.rowText}>
                                    <strong>{a.title}</strong>
                                    <span>
                                        {a.recurrence !== "NONE" && "Desde el "}
                                        {formatDate(a.date)}
                                        {a.place && ` · ${a.place}`}
                                    </span>
                                    <span>
                                        {RECURRENCES.find((o) => o.value === a.recurrence)?.label} · {STATUS_LABELS[a.status]}
                                    </span>
                                </div>
                                {a.status !== "CANCELLED" && (
                                    <>
                                        <button
                                            type="button"
                                            className={`${ui.btn} ${ui.btnOutline}`}
                                            onClick={() => startEdit(a)}
                                            aria-label={`Editar ${a.title}`}
                                        >
                                            <Pencil size={20} aria-hidden="true" /> Editar
                                        </button>
                                        <button
                                            type="button"
                                            className={`${ui.btn} ${ui.btnDangerOutline}`}
                                            onClick={() => setToCancel(a)}
                                            aria-label={`Cancelar ${a.title}`}
                                        >
                                            <Ban size={20} aria-hidden="true" /> Cancelar
                                        </button>
                                    </>
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
            </section>

            {toCancel && (
                <ConfirmCancel
                    title={toCancel.title}
                    onConfirm={() => handleCancel(toCancel)}
                    onClose={() => setToCancel(null)}
                />
            )}
        </>
    );
}

function PeopleActivities({ groupId }: { groupId: string }) {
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
            <Activities key={personId} groupId={groupId} personId={personId} />
        </>
    );
}

export default function Agenda() {
    const user = getTokenPayload();
    const { data: groups, loading, error } = useApi<MyGroup[]>("/groups");
    const active = groups ? pickActiveGroup(groups) : null;

    return (
        <AppLayout nav={getNav(user?.role)} navLabel={getNavLabel(user?.role)}>
            <header className={ui.pageHeader}>
                <div className={ui.titleRow}>
                    <h1>Agenda</h1>
                </div>
                {active && <p className={ui.lead}>Grupo: {active.name}</p>}
            </header>

            {loading && <p className={ui.muted}>Cargando...</p>}
            {error && <p className={ui.formError} role="alert">{error}</p>}
            {groups && !active && <p className={ui.muted}>Primero tenés que sumarte a un grupo.</p>}

            {active && user?.role === "OLDER-ADULT" && (
                <Activities key={active._id} groupId={active._id} personId={user.id} />
            )}
            {active && user && user.role !== "OLDER-ADULT" && (
                <PeopleActivities key={active._id} groupId={active._id} />
            )}
        </AppLayout>
    );
}