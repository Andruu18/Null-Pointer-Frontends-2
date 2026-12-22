import { useState } from "react";
import { NavLink } from "react-router";
import {
  CalendarDays,
  Check,

  Phone,
  Pill,
  ShieldAlert,

  Sun,
  Users,
} from "lucide-react";
import AppLayout from "../../Components/AppLayout/AppLayout";
import { getTokenPayload } from "../../Auth/token";
import { getNav, getNavLabel } from "../../Utils/Navigation";
import ui from "../Dashboard.module.css";
import MyGroupsCard from "../../Components/Groups/MyGroupCard";
import { DASHBOARD_REFRESH, useApi } from "../../Hooks/useApi";
import type { AgendaItem } from "../../Utils/AgendaTypes";

// TEMPORAL: datos de ejemplo hasta que existan los módulos reales
const MEDICATION = { name: "Remedio de la presión", detail: "08:00 · 1 comprimido" };

// "11:00 · Centro de jubilados", o solo la hora si no tiene lugar
const formatDetail = (item: AgendaItem) => {
  const time = new Date(item.date).toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return item.place ? `${time} · ${item.place}` : time;
};


const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "¡Buenos días";
  if (hour < 20) return "¡Buenas tardes";
  return "¡Buenas noches";
};

export default function PacientHome() {
  const user = getTokenPayload();
  const [takenAt, setTakenAt] = useState<string | null>(null);
  const taken = takenAt !== null;
  // Agenda real del día; se refresca sola como el resto del dashboard
  const today = useApi<AgendaItem[]>("/agenda/day", { refreshEvery: DASHBOARD_REFRESH });

  // Se puede deshacer por si se toca sin querer
  const handleToggleTaken = () => {
    if (taken) {
      setTakenAt(null);
      return;
    }
    setTakenAt(
      new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" }),
    );
  };

  return (
    <AppLayout nav={getNav(user?.role)} navLabel={getNavLabel(user?.role)}>
      <section className={ui.hero}>
        <div className={ui.titleRow}>
          <h1>
            {getGreeting()}, {user?.name}!
          </h1>
          <Sun size={34} className={ui.sun} aria-hidden="true" />
        </div>
        <p className={ui.lead}>Estamos cerca para acompañarte en tu rutina de hoy.</p>
      </section>

      <div className={ui.grid}>
        <section
          className={`${ui.card} ${ui.cardCream} ${ui.cardCol} ${ui.span7}`}
          aria-labelledby="meds-title"
        >
          <div className={ui.cardHeader}>
            <h2 id="meds-title" className={ui.cardTitle}>
              <Pill size={26} aria-hidden="true" /> Tus medicamentos
            </h2>
            <span
              role="status"
              className={`${ui.pill} ${taken ? ui.pillGreen : ui.pillWine}`}
            >
              {taken ? "Al día" : "1 pendiente"}
            </span>
          </div>

          <div className={`${ui.row} ${ui.rowBoxed}`}>
            <span className={`${ui.circle} ${ui.circleLg} ${ui.tCream}`} aria-hidden="true">
              <Pill size={30} />
            </span>
            <div className={ui.rowText}>
              <strong>{MEDICATION.name}</strong>
              <span>{MEDICATION.detail}</span>
            </div>
          </div>

          <button
            className={`${ui.btn} ${ui.btnPrimary} ${ui.btnBlock}`}
            onClick={handleToggleTaken}
          >
            <Check size={22} aria-hidden="true" />
            {taken ? `Tomado a las ${takenAt} · Deshacer` : "Ya lo tomé"}
          </button>
        </section>

        <section className={`${ui.card} ${ui.cardCol} ${ui.span5}`} aria-labelledby="today-title">
          <h2 id="today-title" className={ui.cardTitle}>
            <CalendarDays size={26} aria-hidden="true" /> Lo que viene hoy
          </h2>

          {today.loading && !today.data && <p className={ui.lead}>Cargando tu agenda...</p>}
          {today.error && (
            <p role="alert" className={ui.lead}>
              {today.error}{" "}
              <button
                type="button"
                className={`${ui.btn} ${ui.btnOutline}`}
                onClick={today.reload}
              >
                Reintentar
              </button>
            </p>
          )}
          {today.data && today.data.length === 0 && (
            <p className={ui.lead}>No tenés actividades para hoy.</p>
          )}

          {today.data && today.data.length > 0 && (
            <ul className={ui.list}>
              {/* Una actividad repetida tiene el mismo id cada día: se suma la fecha original */}
              {today.data.map((item) => (
                <li key={`${item.activityId}-${item.originalDate}`} className={ui.row}>
                  <span className={`${ui.circle} ${ui.tSoft}`} aria-hidden="true">
                    <CalendarDays size={22} />
                  </span>
                  <div className={ui.rowText}>
                    <strong>{item.title}</strong>
                    <span>{formatDetail(item)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className={ui.quickRow} aria-label="Accesos rápidos">
        <NavLink to="/grupo" className={ui.quickCard}>
          <span className={`${ui.circle} ${ui.circleLg} ${ui.tSoft}`} aria-hidden="true">
            <Users size={26} />
          </span>
          <span className={ui.quickText}>
            <strong>Mi grupo</strong>
            <span>Tu familia y quién ve qué</span>
          </span>
        </NavLink>

        <NavLink to="/estafa" className={ui.quickCard}>
          <span className={`${ui.circle} ${ui.circleLg} ${ui.tSoft}`} aria-hidden="true">
            <ShieldAlert size={26} />
          </span>
          <span className={ui.quickText}>
            <strong>¿Es estafa?</strong>
            <span>Analizar un mensaje</span>
          </span>
        </NavLink>

        <section className={ui.sosCard} aria-labelledby="sos-title">
          <h2 id="sos-title" className={ui.cardTitle}>
            <Phone size={24} aria-hidden="true" /> Necesito ayuda · SOS
          </h2>
          <p>Si necesitás asistencia, presioná este botón.</p>
          {/* TEMPORAL: el envío real de la alerta llega con el módulo de Alertas y SOS */}
          <button className={`${ui.btn} ${ui.btnWhite} ${ui.btnBlock}`}>Enviar alerta</button>
        </section>
      </section>

    

        <MyGroupsCard/>
    </AppLayout>
  );
}