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
import { clearToken } from "../../Auth/token";
import { loadAvatar } from "../../Utils/Avatar";
import { loadPreferences } from "../../Utils/Preferences";
import AccessibilityOptions from "../Accessibility/AccessibilityOptions";
import ReadAloudButton from "../Accessibility/ReadAloudButton";
import { ProfileLink } from "../Profile/UserAvatar";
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

function AccessibilityMenu() {
  const titleId = useId();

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
          // Si no entra en la pantalla (por ejemplo, con letra grande), se desliza
          style={{
            display: "grid",
            gap: "0.75rem",
            width: "26rem",
            maxHeight: "var(--radix-popover-content-available-height)",
            overflowY: "auto",
          }}
          align="end"
          sideOffset={8}
          collisionPadding={16}
          aria-labelledby={titleId}
        >
          <p className={styles.a11yTitle} id={titleId}>
            Accesibilidad
          </p>
          <AccessibilityOptions />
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
  const contentRef = useRef<HTMLElement>(null);


  const [moreOpen, setMoreOpen] = useState(false);


  useEffect(() => {
    getPushStatus().catch(() => undefined);
    void loadPreferences();
    void loadAvatar();
  }, []);

  const hasMore = nav.length > MOBILE_SLOTS;
  const extras = hasMore ? nav.slice(MOBILE_SLOTS - 1) : [];

  const matches = (item: NavItem) =>
    item.end
      ? pathname === item.to
      : pathname === item.to || pathname.startsWith(`${item.to}/`);
  const extraActive = extras.some(matches);

  const handleLogout = async () => {
    await Promise.race([
      disconnectPush().catch(() => undefined),
      new Promise((resolve) => setTimeout(resolve, 3000)),
    ]);
    clearToken();
    clearActiveGroup();
    navigate("/login", { replace: true });
  };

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
              onClick={() => navigate("/perfil")}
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

            <ProfileLink />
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