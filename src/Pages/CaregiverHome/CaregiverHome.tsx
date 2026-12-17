import { useState } from "react";
import { NavLink } from "react-router";
import {
  Bell,
  CalendarDays,
  Check,
  ClipboardList,
  Clock,
  Heart,
  House,
  MessageSquarePlus,
  Pill,
  Plus,
  Stethoscope,
  User,
  Users,
} from "lucide-react";
import AppLayout, { type NavItem } from "../../Components/AppLayout/AppLayout";
import { getTokenPayload } from "../../Auth/token";
import { getInitials } from "../../Utils/Initials";
import ui from "../Dashboard.module.css";

// TEMPORAL: datos de ejemplo hasta que existan los módulos reales
const GROUPS = [
  {
    id: "perez",
    name: "Familia Pérez",
    patient: "Rosa Pérez",
    permissions: "Agenda, Medicación y Observaciones",
  },
  {
    id: "garcia",
    name: "Familia García",
    patient: "Carlos García",
    permissions: "Medicación y Turnos",
  },
];

// Las rutas que todavía no existen redirigen a "/" por el catch-all de App.tsx
const NAV: NavItem[] = [
  { to: "/", label: "Panel de cuidados", icon: House, end: true },
  { to: "/agenda", label: "Agenda", icon: CalendarDays },
  { to: "/medicacion", label: "Medicación", icon: Pill },
  { to: "/observaciones", label: "Observaciones", icon: ClipboardList },
  { to: "/alertas", label: "Alertas", icon: Bell },
  { to: "/perfil", label: "Mi perfil", icon: User },
];

export default function CaregiverHome() {
  const user = getTokenPayload();
  const [confirmedAt, setConfirmedAt] = useState<string | null>(null);
  const [activeId, setActiveId] = useState(GROUPS[0].id);

  const active = GROUPS.find((g) => g.id === activeId) ?? GROUPS[0];
  const overdue = confirmedAt === null;

  // Una toma registrada no se desmarca: queda en el historial
  const handleConfirm = () =>
    setConfirmedAt(
      new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" }),
    );

  return (
    <AppLayout
      nav={NAV}
      navLabel="Navegación de cuidador"
      groupLabel={`Grupo: ${active.name} · ${active.patient.split(" ")[0]}`}
      notifications={1}
    >
      <section className={ui.hero}>
        <div className={ui.titleRow}>
          <h1>¡Buen día, {user?.name}!</h1>
          <span className={ui.chip}>{GROUPS.length} personas asignadas</span>
        </div>
        <p className={ui.lead}>
          {overdue
            ? "Tenés 1 toma vencida para revisar y 2 cuidados programados hoy."
            : "No tenés tomas vencidas. Hoy hay 2 cuidados programados."}
        </p>
      </section>

      <div className={ui.grid}>
        <div className={`${ui.stack} ${ui.span8}`}>
          <article className={`${ui.card} ${ui.cardCol}`} aria-labelledby="meds-title">
            <div className={ui.cardHeader}>
              <h2 id="meds-title" className={ui.cardTitle}>
                <Pill size={26} aria-hidden="true" /> Tomas pendientes y vencidas
              </h2>
              <span
                role="status"
                className={`${ui.pill} ${overdue ? ui.pillWine : ui.pillGreen}`}
              >
                {overdue ? "1 vencida" : "Sin vencidas"}
              </span>
            </div>

            <div className={ui.rows}>
              <div className={`${ui.row} ${ui.rowBoxed}`}>
                <span className={`${ui.circle} ${ui.tCream}`} aria-hidden="true">
                  <Clock size={22} />
                </span>
                <div className={ui.rowText}>
                  <strong>Losartán 50 mg · Carlos García</strong>
                  <span>
                    {overdue
                      ? "13:30 · Margen superado (Familia García)"
                      : `13:30 · Registrada a las ${confirmedAt}`}
                  </span>
                </div>
                <button
                  className={`${ui.btn} ${ui.btnPrimary}`}
                  disabled={!overdue}
                  onClick={handleConfirm}
                >
                  <Check size={20} aria-hidden="true" />
                  {overdue ? "Confirmar toma" : "Toma registrada"}
                </button>
              </div>

              <div className={`${ui.row} ${ui.rowBoxed}`}>
                <span className={`${ui.circle} ${ui.tSoft}`} aria-hidden="true">
                  <Pill size={22} />
                </span>
                <div className={ui.rowText}>
                  <strong>Vitamina D · Rosa Pérez</strong>
                  <span>20:00 · 1 cápsula (Familia Pérez)</span>
                </div>
                <span className={`${ui.pill} ${ui.pillSoft}`}>Pendiente</span>
              </div>
            </div>
          </article>

          <section className={`${ui.card} ${ui.cardCol}`} aria-labelledby="agenda-title">
            <div className={ui.cardHeader}>
              <h2 id="agenda-title" className={ui.cardTitle}>
                <CalendarDays size={26} aria-hidden="true" /> Agenda de cuidados de hoy
              </h2>
              {/* TEMPORAL: el alta de actividades llega con el módulo de agenda */}
              <button className={`${ui.btn} ${ui.btnOutline}`}>
                <Plus size={20} aria-hidden="true" />
                Nueva actividad
              </button>
            </div>

            <div className={ui.rows}>
              <div className={`${ui.row} ${ui.rowBoxed}`}>
                <span className={`${ui.circle} ${ui.tSoft}`} aria-hidden="true">
                  <Heart size={22} />
                </span>
                <div className={ui.rowText}>
                  <strong>Control de presión arterial · Rosa Pérez</strong>
                  <span>10:30 · Domicilio Av. San Martín 1234</span>
                </div>
                <span className={`${ui.pill} ${ui.pillGreen}`}>Completado</span>
              </div>

              <div className={`${ui.row} ${ui.rowBoxed}`}>
                <span className={`${ui.circle} ${ui.tSoft}`} aria-hidden="true">
                  <Stethoscope size={22} />
                </span>
                <div className={ui.rowText}>
                  <strong>Acompañamiento a turno · Carlos García</strong>
                  <span>16:00 · Clínica del Parque</span>
                </div>
                <span className={`${ui.pill} ${ui.pillSoft}`}>Pendiente</span>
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
              <NavLink to="/medicacion" className={ui.quickTile}>
                <Pill size={28} aria-hidden="true" />
                <span>Medicación</span>
              </NavLink>
              <NavLink to="/agenda" className={ui.quickTile}>
                <CalendarDays size={28} aria-hidden="true" />
                <span>Agenda</span>
              </NavLink>
              <NavLink to="/observaciones" className={ui.quickTile}>
                <ClipboardList size={28} aria-hidden="true" />
                <span>Observaciones</span>
              </NavLink>
              <NavLink to="/alertas" className={ui.quickTile}>
                <Bell size={28} aria-hidden="true" />
                <span>Alertas</span>
              </NavLink>
            </div>
          </section>

          <article className={`${ui.card} ${ui.cardCol}`} aria-labelledby="obs-title">
            <div className={ui.cardHeader}>
              <h2 id="obs-title" className={ui.cardTitle}>
                Observaciones
              </h2>
              <NavLink to="/observaciones" className={ui.link}>
                Ver todas
              </NavLink>
            </div>
            <div className={ui.note}>
              <span className={ui.noteMeta}>Rosa Pérez · Hoy 10:35</span>
              <p>Presión estable (120/80). Buen ánimo antes del taller.</p>
            </div>
            {/* TEMPORAL: las observaciones llegan con el módulo de seguimiento */}
            <button className={`${ui.btn} ${ui.btnOutline} ${ui.btnBlock}`}>
              <MessageSquarePlus size={20} aria-hidden="true" />
              Registrar observación
            </button>
          </article>
        </div>
      </div>

      <section className={`${ui.card} ${ui.cardCol}`} aria-labelledby="groups-title">
        <div className={ui.groupTitle}>
          <Users size={28} aria-hidden="true" />
          <div>
            <h2 id="groups-title" className={ui.cardTitle}>
              Mis grupos familiares
            </h2>
            <p>
              Tu acceso se valida por grupo y por autorización vigente de cada persona mayor.
            </p>
          </div>
        </div>

        <div className={ui.rows}>
          {GROUPS.map((g) => (
            <div key={g.id} className={`${ui.row} ${ui.rowBoxed}`}>
              <span className={`${ui.circle} ${ui.tPrimary}`} aria-hidden="true">
                {getInitials(g.name)}
              </span>
              <div className={ui.rowText}>
                <strong>
                  {g.name} · {g.patient}
                </strong>
                <span>Permisos: {g.permissions}</span>
              </div>
              {g.id === activeId ? (
                <span className={`${ui.pill} ${ui.pillGreen}`}>Activo</span>
              ) : (
                <button
                  className={`${ui.btn} ${ui.btnOutline}`}
                  aria-label={`Seleccionar ${g.name}`}
                  onClick={() => setActiveId(g.id)}
                >
                  Seleccionar
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </AppLayout>
  );
}