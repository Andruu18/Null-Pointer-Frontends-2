import { useState } from "react";
import { NavLink } from "react-router";
import {
  Activity,
  Bell,
  CalendarDays,
  Check,
  ChevronRight,
  ClipboardCheck,
  MessageCircle,
  Pill,
  Send,
  ShieldAlert,
  Users,
} from "lucide-react";
import AppLayout from "../../Components/AppLayout/AppLayout";
import { getTokenPayload } from "../../Auth/token";

import { getNav, getNavLabel } from "../../Utils/Navigation";
import ui from "../Dashboard.module.css";
import MyGroupsCard from "../../Components/Groups/MyGroupCard";

// TEMPORAL: datos de ejemplo hasta que existan los módulos reales
const PATIENT = { name: "Rosa Pérez", first: "Rosa" };


export default function FamilyHome() {
  const user = getTokenPayload();
  const [acknowledged, setAcknowledged] = useState(false);

  return (
    <AppLayout nav={getNav(user?.role)} navLabel={getNavLabel(user?.role)} notifications={2}>
      <section className={ui.hero}>
        <div className={ui.titleRow}>
          <h1>¡Hola, {user?.name}!</h1>
          <span className={ui.chip}>Acceso autorizado por {PATIENT.first}</span>
        </div>
        <p className={ui.lead}>
          Este es el resumen de hoy para acompañar a tu familiar respetando su privacidad.
        </p>
      </section>

      <div className={ui.grid}>
        <div className={`${ui.stack} ${ui.span8}`}>
          <article className={`${ui.card} ${ui.cardCol}`} aria-labelledby="alerts-title">
            <div className={ui.cardHeader}>
              <h2 id="alerts-title" className={ui.cardTitle}>
                <Bell size={26} aria-hidden="true" /> Alertas abiertas
              </h2>
              <span
                role="status"
                className={`${ui.pill} ${acknowledged ? ui.pillGreen : ui.pillWine}`}
              >
                {acknowledged ? "Atendida" : "1 pendiente"}
              </span>
            </div>

            <div className={`${ui.row} ${ui.rowBoxed}`}>
              <span className={`${ui.circle} ${ui.tCream}`} aria-hidden="true">
                <ShieldAlert size={22} />
              </span>
              <div className={ui.rowText}>
                <strong>Consulta de posible estafa</strong>
                <span>{PATIENT.first} pidió avisar a la familia · Hoy 11:15</span>
              </div>
              {/* Una alerta atendida no se desmarca: ACKNOWLEDGED es un estado definitivo */}
              <button
                className={`${ui.btn} ${ui.btnPrimary}`}
                disabled={acknowledged}
                onClick={() => setAcknowledged(true)}
              >
                <Check size={20} aria-hidden="true" />
                {acknowledged ? `En atención (${user?.name})` : "Atender alerta"}
              </button>
            </div>
          </article>

          <section className={`${ui.card} ${ui.cardCol}`} aria-labelledby="follow-title">
            <div className={ui.cardHeader}>
              <h2 id="follow-title" className={ui.cardTitle}>
                <ClipboardCheck size={26} aria-hidden="true" /> Seguimiento autorizado de{" "}
                {PATIENT.first}
              </h2>
              <NavLink to="/seguimiento" className={ui.link}>
                Ver historial <ChevronRight size={20} aria-hidden="true" />
              </NavLink>
            </div>

            <div className={ui.metrics}>
              <div className={ui.metric}>
                <span className={ui.metricValue}>1 / 2</span>
                <span>Tomas confirmadas</span>
              </div>
              <div className={ui.metric}>
                <span className={ui.metricValue}>2</span>
                <span>Actividades hoy</span>
              </div>
              <div className={ui.metric}>
                <span className={ui.metricValue}>0</span>
                <span>Tomas vencidas</span>
              </div>
            </div>

            <div className={ui.rows}>
              <div className={`${ui.row} ${ui.rowBoxed}`}>
                <span className={`${ui.circle} ${ui.tSoft}`} aria-hidden="true">
                  <Pill size={22} />
                </span>
                <div className={ui.rowText}>
                  <strong>Remedio de la presión</strong>
                  <span>08:00 · Confirmado por {PATIENT.first} a las 08:05</span>
                </div>
                <span className={`${ui.pill} ${ui.pillGreen}`}>Confirmado</span>
              </div>

              <div className={`${ui.row} ${ui.rowBoxed}`}>
                <span className={`${ui.circle} ${ui.tSoft}`} aria-hidden="true">
                  <CalendarDays size={22} />
                </span>
                <div className={ui.rowText}>
                  <strong>Taller de memoria</strong>
                  <span>11:00 · Centro de jubilados</span>
                </div>
                <span className={`${ui.pill} ${ui.pillSoft}`}>Programado</span>
              </div>
            </div>
          </section>
        </div>

        <div className={`${ui.stack} ${ui.span4}`}>
          <section className={`${ui.card} ${ui.cardTint} ${ui.cardCol}`} aria-labelledby="quick-title">
            <h2 id="quick-title" className={ui.cardTitle}>
              Accesos rápidos
            </h2>
            <div className={ui.quickGrid}>
              <NavLink to="/seguimiento" className={ui.quickTile}>
                <Activity size={28} aria-hidden="true" />
                <span>Seguimiento</span>
              </NavLink>
              <NavLink to="/alertas" className={ui.quickTile}>
                <Bell size={28} aria-hidden="true" />
                <span>Alertas</span>
              </NavLink>
              <NavLink to="/mensajes" className={ui.quickTile}>
                <MessageCircle size={28} aria-hidden="true" />
                <span>Mensajes</span>
              </NavLink>
              <NavLink to="/grupo" className={ui.quickTile}>
                <Users size={28} aria-hidden="true" />
                <span>Mis grupos</span>
              </NavLink>
            </div>
          </section>

          <article className={`${ui.card} ${ui.cardCol}`} aria-labelledby="msg-title">
            <div className={ui.cardHeader}>
              <h2 id="msg-title" className={ui.cardTitle}>
                Mensajes con {PATIENT.first}
              </h2>
              <NavLink to="/mensajes" className={ui.link}>
                Ver todos
              </NavLink>
            </div>
            <div className={ui.note}>
              <span className={ui.noteMeta}>{PATIENT.first} · Hoy 10:30</span>
              <p>Gracias, ya llegué al taller.</p>
            </div>
            {/* TEMPORAL: la mensajería es un módulo opcional */}
            <button className={`${ui.btn} ${ui.btnOutline} ${ui.btnBlock}`}>
              <Send size={20} aria-hidden="true" />
              Enviar foto o audio
            </button>
          </article>
        </div>
      </div>

      <MyGroupsCard/>
    </AppLayout>
  );
}