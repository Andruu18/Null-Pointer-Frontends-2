import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { NavLink, useLocation, useNavigate } from "react-router";
import * as Popover from "@radix-ui/react-popover";
import {
  Accessibility,
  Bell,
  Ellipsis,
  LogOut,
  type LucideIcon,
} from "lucide-react";
import { clearToken, getTokenPayload } from "../../Auth/token";
import {
  loadPreferences,
  savePreferences,
  usePreferences,
  type FontScale,
} from "../../Utils/Preferences";
import ReadAloudButton from "../Accessibility/ReadAloudButton";
import { disconnectPush, getPushStatus } from "../../Utils/Push";
import { clearActiveGroup } from "../../Utils/ActiveGroup";
import logo from "../../assets/Logo-Cerca.png";
import styles from "./AppLayout.module.css";

export type NavItem = {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
};

type Props = {
  nav: NavItem[];
  navLabel: string;
  groupLabel?: string; // nombre del grupo activo; si no viene, se usa el guardado
  notifications?: number; // cantidad sin leer
  children: ReactNode;
};

// Lugares en la barra de abajo del celular (si hay más, el último es "Más")
const MOBILE_SLOTS = 4;

const FONT_OPTIONS: { scale: FontScale; label: string; sampleSize: string }[] = [
  { scale: "small", label: "Chica", sampleSize: "0.9rem" },
  { scale: "normal", label: "Normal", sampleSize: "1.15rem" },
  { scale: "large", label: "Grande", sampleSize: "1.45rem" },
];

function AccessibilityMenu() {
  const { fontSize: scale } = usePreferences();
  const titleId = useId();

  const handleScale = (next: FontScale) => {
    // Si falla el servidor, igual queda aplicado en este dispositivo
    savePreferences({ fontSize: next }).catch(() => undefined);
  };

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          type="button"
          className={styles.iconBtn}
          aria-label="Opciones de accesibilidad"
        >
          <Accessibility size={24} aria-hidden="true" />
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          className={styles.a11yPanel}
          align="end"
          sideOffset={8}
          collisionPadding={16}
        >
          <p className={styles.a11yTitle} id={titleId}>
            Tamaño de letra
          </p>
          <div
            role="group"
            aria-labelledby={titleId}
            className={styles.fontOptions}
          >
            {FONT_OPTIONS.map((o) => (
              <button
                key={o.scale}
                type="button"
                className={styles.fontBtn}
                aria-pressed={scale === o.scale}
                onClick={() => handleScale(o.scale)}
              >
                <span className={styles.fontSample} style={{ fontSize: o.sampleSize }}>
                  A
                </span>
                <span>{o.label}</span>
              </button>
            ))}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export default function AppLayout({
  nav,
  navLabel,
  notifications,
  children,
}: Props) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const user = getTokenPayload();
  const contentRef = useRef<HTMLElement>(null);

  // El panel "Más" se controla con estado para poder cerrarlo al navegar
  const [moreOpen, setMoreOpen] = useState(false);

  // Al entrar: reactiva las notificaciones si las había aceptado y aplica sus preferencias
  useEffect(() => {
    getPushStatus().catch(() => undefined);
    void loadPreferences();
  }, []);

  const hasMore = nav.length > MOBILE_SLOTS;
  const extras = hasMore ? nav.slice(MOBILE_SLOTS - 1) : [];

  const matches = (item: NavItem) =>
    item.end
      ? pathname === item.to
      : pathname === item.to || pathname.startsWith(`${item.to}/`);
  const extraActive = extras.some(matches);

  const handleLogout = async () => {
    // Sin sesión no llegan avisos a este dispositivo. Espera 3 segundos como máximo
    await Promise.race([
      disconnectPush().catch(() => undefined),
      new Promise((resolve) => setTimeout(resolve, 3000)),
    ]);
    clearToken();
    clearActiveGroup();
    navigate("/login", { replace: true });
  };

  const initials = `${user?.name?.charAt(0) ?? ""}${user?.lastname?.charAt(0) ?? ""}`.toUpperCase();

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <img className={styles.logo} src={logo} alt="Cerca" />

        <nav aria-label={navLabel} className={styles.nav}>
          {nav.map(({ to, label, icon: Icon, end }, i) => {
            const isExtra = hasMore && i >= MOBILE_SLOTS - 1;
            return (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  [styles.navItem, isActive && styles.navActive, isExtra && styles.navExtra]
                    .filter(Boolean)
                    .join(" ")
                }
              >
                <Icon size={22} aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            );
          })}

          {hasMore && (
            <Popover.Root open={moreOpen} onOpenChange={setMoreOpen}>
              <Popover.Trigger asChild>
                <button
                  type="button"
                  className={`${styles.navItem} ${styles.moreBtn} ${
                    extraActive ? styles.navActive : ""
                  }`}
                >
                  <Ellipsis size={22} aria-hidden="true" />
                  <span>Más</span>
                </button>
              </Popover.Trigger>

              <Popover.Portal>
                <Popover.Content
                  className={styles.moreSheet}
                  side="top"
                  align="end"
                  sideOffset={8}
                  collisionPadding={8}
                  aria-label="Más secciones"
                >
                  {extras.map(({ to, label, icon: Icon, end }) => (
                    <NavLink
                      key={to}
                      to={to}
                      end={end}
                      onClick={() => setMoreOpen(false)}
                      className={({ isActive }) =>
                        `${styles.navItem} ${isActive ? styles.navActive : ""}`
                      }
                    >
                      <Icon size={24} aria-hidden="true" />
                      <span>{label}</span>
                    </NavLink>
                  ))}
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>
          )}

          <button
            type="button"
            className={`${styles.navItem} ${styles.logoutNav}`}
            onClick={handleLogout}
          >
            <LogOut size={22} aria-hidden="true" />
            <span>Cerrar sesión</span>
          </button>
        </nav>
      </aside>

      <div className={styles.content}>
        <header className={styles.topbar}>
          <div className={styles.topActions}>
            <AccessibilityMenu />

            <button
              type="button"
              className={styles.iconBtn}
              onClick={() => navigate("/ajustes")}
              aria-label={
                notifications
                  ? `Notificaciones, ${notifications} sin leer`
                  : "Notificaciones"
              }
            >
              <Bell size={22} aria-hidden="true" />
              {notifications ? (
                <span className={styles.bellBadge} aria-hidden="true">
                  {notifications > 99 ? "99+" : notifications}
                </span>
              ) : null}
            </button>

            <button
              type="button"
              className={`${styles.iconBtn} ${styles.logoutTop}`}
              aria-label="Cerrar sesión"
              onClick={handleLogout}
            >
              <LogOut size={22} aria-hidden="true" />
            </button>

            <div
              className={styles.avatar}
              role="img"
              aria-label={`Sesión de ${user?.name ?? ""} ${user?.lastname ?? ""}`}
            >
              {initials}
            </div>
          </div>
        </header>

        <main ref={contentRef} className={styles.main}>
          <ReadAloudButton key={pathname} contentRef={contentRef} />
          {children}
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