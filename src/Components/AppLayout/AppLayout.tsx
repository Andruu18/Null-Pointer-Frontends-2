import {
  useEffect,
  useId,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type RefObject,
  type SetStateAction,
} from "react";
import { NavLink, useLocation, useNavigate } from "react-router";
import {
  Accessibility,
  Bell,
  Ellipsis,
  LogOut,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { clearToken, getTokenPayload } from "../../Auth/token";
import { getFontScale, setFontScale, type FontScale } from "../../Utils/FontSize";
import logo from "../../assets/Corazón de manos entrelazadas.png";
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
  groupLabel?: string; // texto del grupo activo, arriba a la izquierda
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

// Cierra un panel con clic afuera o con Escape
function useDismiss(
  containerRef: RefObject<HTMLElement | null>,
  open: boolean,
  setOpen: Dispatch<SetStateAction<boolean>>,
  triggerRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, containerRef, setOpen, triggerRef]);
}

function AccessibilityMenu() {
  const [open, setOpen] = useState(false);
  const [scale, setScale] = useState<FontScale>(getFontScale);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useDismiss(wrapperRef, open, setOpen, buttonRef);

  const handleScale = (next: FontScale) => {
    setFontScale(next);
    setScale(next);
  };

  return (
    <div
      ref={wrapperRef}
      className={styles.a11yWrapper}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className={styles.iconBtn}
        aria-label="Opciones de accesibilidad"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        <Accessibility size={24} aria-hidden="true" />
      </button>

      {open && (
        <div id={panelId} className={styles.a11yPanel}>
          <p className={styles.a11yTitle} id={`${panelId}-title`}>
            Tamaño de letra
          </p>
          <div
            role="group"
            aria-labelledby={`${panelId}-title`}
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
        </div>
      )}
    </div>
  );
}

export default function AppLayout({
  nav,
  navLabel,
  groupLabel,
  notifications,
  children,
}: Props) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const user = getTokenPayload();

  const [moreOpen, setMoreOpen] = useState(false);
  const asideRef = useRef<HTMLElement>(null);
  const moreBtnRef = useRef<HTMLButtonElement>(null);
  const moreId = useId();

  useDismiss(asideRef, moreOpen, setMoreOpen, moreBtnRef);

  const hasMore = nav.length > MOBILE_SLOTS;
  const extras = hasMore ? nav.slice(MOBILE_SLOTS - 1) : [];

  const matches = (item: NavItem) =>
    item.end
      ? pathname === item.to
      : pathname === item.to || pathname.startsWith(`${item.to}/`);
  const extraActive = extras.some(matches);

  const handleLogout = () => {
    clearToken();
    navigate("/login", { replace: true });
  };

  const initials = `${user?.name?.charAt(0) ?? ""}${user?.lastname?.charAt(0) ?? ""}`.toUpperCase();

  return (
    <div className={styles.layout}>
      <aside ref={asideRef} className={styles.sidebar}>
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
            <button
              ref={moreBtnRef}
              type="button"
              className={`${styles.navItem} ${styles.moreBtn} ${
                extraActive ? styles.navActive : ""
              }`}
              aria-expanded={moreOpen}
              aria-controls={moreId}
              onClick={() => setMoreOpen((o) => !o)}
            >
              <Ellipsis size={22} aria-hidden="true" />
              <span>Más</span>
            </button>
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

        {hasMore && moreOpen && (
          <nav id={moreId} aria-label="Más secciones" className={styles.moreSheet}>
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
          </nav>
        )}
      </aside>

      <div className={styles.content}>
        <header className={styles.topbar}>
          {groupLabel && (
            <div className={styles.groupChip}>
              <UsersRound size={20} aria-hidden="true" />
              <span>{groupLabel}</span>
            </div>
          )}

          <div className={styles.topActions}>
            <AccessibilityMenu />

            <button
              type="button"
              className={styles.iconBtn}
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

        <main className={styles.main}>{children}</main>

        <footer className={styles.footer}>
          <span>
            <strong>Cerca</strong> · Juntos, siempre
          </span>
        </footer>
      </div>
    </div>
  );
}