import { useState } from "react";
import { NavLink } from "react-router";
import {
  Brain,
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

// TEMPORAL: datos de ejemplo hasta que existan los módulos reales
const MEDICATION = { name: "Remedio de la presión", detail: "08:00 · 1 comprimido" };
const UPCOMING = [
  { id: 1, icon: Brain, title: "Taller de memoria", detail: "11:00 · Centro de jubilados" },
  { id: 2, icon: Phone, title: "Llamar a Lucía", detail: "17:00 · Tu hija" },
];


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
          <ul className={ui.list}>
            {UPCOMING.map(({ id, icon: Icon, title, detail }) => (
              <li key={id} className={ui.row}>
                <span className={`${ui.circle} ${ui.tSoft}`} aria-hidden="true">
                  <Icon size={22} />
                </span>
                <div className={ui.rowText}>
                  <strong>{title}</strong>
                  <span>{detail}</span>
                </div>
              </li>
            ))}
          </ul>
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