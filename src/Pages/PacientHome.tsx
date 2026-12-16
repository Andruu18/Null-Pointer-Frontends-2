import { useState } from "react";
import { NavLink, useNavigate } from "react-router";
import {
  Bell,
  CalendarDays,
  Check,
  ChevronRight,
  Heart,
  House,
  LogOut,
  Phone,
  Pill,
  ShieldAlert,
  Sun,
  User,
  Users,
} from "lucide-react";
import { clearToken,getTokenPayload } from "../Auth/token";
import {
  getFontScale,
  setFontScale,
  type FontScale,
} from "../Utils/FontSize.ts";
import logo from "../assets/Corazón de manos entrelazadas.png";
import styles from "./PacientHome.module.css";

// TEMPORAL: datos de ejemplo hasta que existan los módulos reales
const MEDICATION = { name: "Remedio de la presión", detail: "8:00 · 1 comprimido" };
const UPCOMING = [
  { id: 1, icon: CalendarDays, title: "Taller de memoria", detail: "11:00 · Centro de jubilados" },
  { id: 2, icon: Phone, title: "Llamar a Lucía", detail: "17:00 · Tu hija" },
];
const FAMILY = [
  { id: 1, name: "Lucía", relation: "Hija" },
  { id: 2, name: "Martín", relation: "Hijo" },
  { id: 3, name: "Ana", relation: "Nieta" },
];

// Las rutas que todavía no existen redirigen a "/" por el catch-all de App.tsx
const NAV = [
  { to: "/", label: "Mi día", icon: House, end: true },
  { to: "/medicacion", label: "Medicación", icon: Pill },
  { to: "/familia", label: "Mi familia", icon: Users },
  { to: "/estafa", label: "¿Es estafa?", icon: ShieldAlert },
  { to: "/alertas", label: "Alertas y SOS", icon: Bell },
  { to: "/perfil", label: "Mi perfil", icon: User },
];

const FONT_OPTIONS: { scale: FontScale; label: string; aria: string }[] = [
  { scale: "small", label: "A-", aria: "Letra más chica" },
  { scale: "normal", label: "A", aria: "Letra normal" },
  { scale: "large", label: "A+", aria: "Letra más grande" },
];

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "¡Buenos días";
  if (hour < 20) return "¡Buenas tardes";
  return "¡Buenas noches";
};

export default function PatientHome() {
  const navigate = useNavigate();
  const user = getTokenPayload();
  const [taken, setTaken] = useState(false);
  const [scale, setScale] = useState<FontScale>(getFontScale());

  const handleLogout = () => {
    clearToken();
    navigate("/login", { replace: true });
  };

  const handleScale = (next: FontScale) => {
    setFontScale(next);
    setScale(next);
  };

  const initials = `${user?.name.charAt(0) ?? ""}${user?.lastname.charAt(0) ?? ""}`.toUpperCase();

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <img className={styles.logo} src={logo} alt="Cerca" />
        <nav aria-label="Principal" className={styles.nav}>
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `${styles.navItem} ${isActive ? styles.navActive : ""}`
              }
            >
              <Icon size={22} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
          <button className={styles.navItem} onClick={handleLogout}>
            <LogOut size={22} aria-hidden="true" />
            <span>Cerrar sesión</span>
          </button>
        </nav>
      </aside>

      <div className={styles.content}>
        <header className={styles.topbar}>
          <div className={styles.fontControls} role="group" aria-label="Tamaño de letra">
            {FONT_OPTIONS.map((o) => (
              <button
                key={o.scale}
                aria-label={o.aria}
                aria-pressed={scale === o.scale}
                className={styles.fontBtn}
                onClick={() => handleScale(o.scale)}
              >
                {o.label}
              </button>
            ))}
          </div>
          <button className={styles.iconBtn} aria-label="Notificaciones">
            <Bell size={22} aria-hidden="true" />
          </button>
          <div className={styles.avatar} aria-label={`Sesión de ${user?.name} ${user?.lastname}`}>
            {initials}
          </div>
        </header>

        <main className={styles.main}>
          <section className={styles.banner}>
            <div>
              <h1>
                {getGreeting()}, {user?.name}! <Sun size={32} className={styles.sun} aria-hidden="true" />
              </h1>
              <p>Este es tu día. Estamos cerca para acompañarte.</p>
            </div>
            <Heart size={40} className={styles.bannerHeart} aria-hidden="true" />
          </section>

          <div className={styles.grid}>
            <section className={`${styles.card} ${styles.meds}`} aria-labelledby="meds-title">
              <div className={styles.cardHeader}>
                <h2 id="meds-title">
                  <Pill size={26} aria-hidden="true" /> Tus medicamentos
                </h2>
                <span className={taken ? styles.badgeOk : styles.badge}>
                  {taken ? "Todo tomado" : "1 pendiente"}
                </span>
              </div>
              <div className={styles.medRow}>
                <div className={styles.medIcon} aria-hidden="true">
                  <Pill size={34} />
                </div>
                <div className={styles.medInfo}>
                  <strong>{MEDICATION.name}</strong>
                  <span>{MEDICATION.detail}</span>
                </div>
                <button
                  className={styles.takeBtn}
                  disabled={taken}
                  onClick={() => setTaken(true)}
                >
                  <Check size={22} aria-hidden="true" />
                  {taken ? "Tomado" : "Ya lo tomé"}
                </button>
              </div>
            </section>

            <section className={`${styles.card} ${styles.quick}`} aria-labelledby="quick-title">
              <h2 id="quick-title">Accesos rápidos</h2>
              <div className={styles.quickGrid}>
                <NavLink to="/familia" className={styles.quickItem}>
                  <Users size={30} aria-hidden="true" />
                  Mi familia
                </NavLink>
                <NavLink to="/estafa" className={styles.quickItem}>
                  <ShieldAlert size={30} aria-hidden="true" />
                  ¿Es estafa?
                </NavLink>
                <NavLink to="/alertas" className={`${styles.quickItem} ${styles.quickWide}`}>
                  <Bell size={30} aria-hidden="true" />
                  Alertas y SOS
                </NavLink>
              </div>
            </section>

            <section className={`${styles.card} ${styles.today}`} aria-labelledby="today-title">
              <h2 id="today-title">
                <CalendarDays size={26} aria-hidden="true" /> Lo que viene hoy
              </h2>
              <ul className={styles.list}>
                {UPCOMING.map(({ id, icon: Icon, title, detail }) => (
                  <li key={id} className={styles.listItem}>
                    <Icon size={26} aria-hidden="true" />
                    <div>
                      <strong>{title}</strong>
                      <span>{detail}</span>
                    </div>
                    <ChevronRight size={22} aria-hidden="true" />
                  </li>
                ))}
              </ul>
            </section>

            <section className={`${styles.card} ${styles.family}`} aria-labelledby="family-title">
              <div className={styles.cardHeader}>
                <h2 id="family-title">
                  <Users size={26} aria-hidden="true" /> Tu familia
                </h2>
                <NavLink to="/familia" className={styles.seeAll}>
                  Ver todos
                </NavLink>
              </div>
              <ul className={styles.members}>
                {FAMILY.map((m) => (
                  <li key={m.id}>
                    <div className={styles.memberAvatar} aria-hidden="true">
                      {m.name.charAt(0)}
                    </div>
                    <strong>{m.name}</strong>
                    <span>{m.relation}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className={`${styles.card} ${styles.sos}`} aria-labelledby="sos-title">
              <h2 id="sos-title">
                <Phone size={26} aria-hidden="true" /> Necesito ayuda · SOS
              </h2>
              <p>Si te sentís en peligro o necesitás asistencia, presioná este botón.</p>
              {/* TEMPORAL: el envío real de la alerta llega con el módulo de Alertas y SOS */}
              <button className={styles.sosBtn}>Enviar alerta</button>
            </section>
          </div>
        </main>

        <footer className={styles.footer}>
          <span>
            <strong>Cerca</strong> · Juntos, siempre
          </span>
        </footer>
      </div>
    </div>
  );
}