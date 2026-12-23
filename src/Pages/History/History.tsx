import { useState } from "react";
import AppLayout from "../../Components/AppLayout/AppLayout";
import { getTokenPayload } from "../../Auth/token";
import { DASHBOARD_REFRESH, useApi } from "../../Hooks/useApi";
import { pickActiveGroup } from "../../Utils/ActiveGroup";
import type { MyGroup, Person } from "../../Utils/GroupTypes";
import { getNav, getNavLabel } from "../../Utils/Navigation";
import type { Treatment } from "../../Utils/TreatmentTypes";
import ui from "../Group.module.css";

type Tracking = {
    intakes: {
        _id: string;
        treatment: Treatment | null;
        scheduledAt: string;
        status: "PENDING" | "CONFIRMED" | "OVERDUE" | "SKIPPED";
    }[];
    activities: {
        activityId: string;
        originalDate: string;
        title: string;
        date: string;
        status: "PENDING" | "COMPLETED";
    }[];
};

const today = () => new Date().toLocaleDateString("en-CA");

const formatDate = (value: string) =>
    new Date(value).toLocaleString("es-AR", { dateStyle: "medium", timeStyle: "short" });

function Records({ groupId }: { groupId: string }) {
    const people = useApi<Person[]>(`/groups/${groupId}/people`);
    const [selected, setSelected] = useState("");
    const [from, setFrom] = useState(today);
    const [to, setTo] = useState(today);
    const [now] = useState(() => Date.now());
    const personId = selected || people.data?.[0]?.userId;

    const { data, loading, error } = useApi<Tracking>(
        `/groups/${groupId}/people/${personId}/tracking?from=${from}&to=${to}`,
        { enabled: Boolean(personId && from && to), refreshEvery: DASHBOARD_REFRESH },
    );

    if (people.loading) return <p className={ui.muted}>Cargando...</p>;
    if (people.error) return <p className={ui.formError} role="alert">{people.error}</p>;
    if (!personId) return <p className={ui.muted}>No hay adultos mayores en este grupo.</p>;

    const items = [
        ...(data?.intakes ?? []).map((i) => ({
            key: i._id,
            title: i.treatment ? `${i.treatment.name} (${i.treatment.dose})` : "Medicación",
            date: i.scheduledAt,
            status:
                i.status === "CONFIRMED" ? "Confirmada" : i.status === "OVERDUE" ? "Vencida" : i.status === "SKIPPED" ? "Omitida" : "Pendiente",
        })),
        ...(data?.activities ?? []).map((a) => ({
            key: `${a.activityId}-${a.originalDate}`,
            title: a.title,
            date: a.date,
            status:
                a.status === "COMPLETED"
                    ? "Completada"
                    : new Date(a.date).getTime() < now ? "Vencida" : "Pendiente",
        })),
    ].sort((a, b) => Date.parse(a.date) - Date.parse(b.date));

    return (
        <section className={ui.card}>
            <div className={ui.form}>
                <div className={ui.field}>
                    <label htmlFor="person">Persona</label>
                    <select id="person" value={personId} onChange={(e) => setSelected(e.target.value)}>
                        {people.data?.map((p) => (
                            <option key={p.userId} value={p.userId}>{p.name} {p.lastname}</option>
                        ))}
                    </select>
                </div>
                <div className={ui.field}>
                    <label htmlFor="from">Desde</label>
                    <input id="from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
                </div>
                <div className={ui.field}>
                    <label htmlFor="to">Hasta</label>
                    <input id="to" type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} />
                </div>
            </div>

            {!from || !to ? (
                <p className={ui.muted}>Elegí las dos fechas.</p>
            ) : loading ? (
                <p className={ui.muted}>Cargando...</p>
            ) : error ? (
                <p className={ui.formError} role="alert">{error}</p>
            ) : items.length === 0 ? (
                <p className={ui.muted}>No hay registros disponibles para esas fechas.</p>
            ) : (
                <ul className={ui.history}>
                    {items.map((item) => (
                        <li key={item.key}>
                            <p>{item.title}</p>
                            <time dateTime={item.date}>{formatDate(item.date)}</time>
                            <span>{item.status}</span>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

export default function History() {
    const user = getTokenPayload();
    const { data: groups, loading, error } = useApi<MyGroup[]>("/groups");
    const active = groups ? pickActiveGroup(groups) : null;

    return (
        <AppLayout nav={getNav(user?.role)} navLabel={getNavLabel(user?.role)}>
            <header className={ui.pageHeader}>
                <div className={ui.titleRow}>
                    <h1>Historial de cuidados</h1>
                </div>
                {active && <p className={ui.lead}>Grupo: {active.name}</p>}
            </header>

            {loading && <p className={ui.muted}>Cargando...</p>}
            {error && <p className={ui.formError} role="alert">{error}</p>}
            {groups && !active && <p className={ui.muted}>Primero tenés que sumarte a un grupo.</p>}
            {active && <Records key={active._id} groupId={active._id} />}
        </AppLayout>
    );
}