import { useId, useState } from "react";
import { Link } from "react-router";
import * as Popover from "@radix-ui/react-popover";
import { Bell } from "lucide-react";
import { patchJson } from "../../Auth/Request";
import { useApi } from "../../Hooks/useApi";
import NotificationList, { type NotificationsData } from "./NotificationList";
import ui from "../../Pages/Group.module.css";
import layout from "../AppLayout/AppLayout.module.css";
import styles from "./NotificationsMenu.module.css";

const REFRESH = 15_000; // busca avisos nuevos cada 15 segundos
const VISIBLE = 2; // en la campana van las últimas; el resto, en Mi perfil

export default function NotificationsMenu() {
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const { data, loading, error, reload } = useApi<NotificationsData>("/notifications", {
    refreshEvery: REFRESH,
  });
  const unread = data?.unread ?? 0;

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) reload();
    // Al cerrar quedan leídas, salvo que haya nuevas que no entraron en la campana
    else if (unread > 0 && unread <= VISIBLE) {
      patchJson("/notifications/read").then(reload).catch(() => undefined);
    }
  };

  const close = () => handleOpenChange(false);

  return (
    <Popover.Root open={open} onOpenChange={handleOpenChange}>
      <Popover.Trigger asChild>
        <button
          type="button"
          className={layout.iconBtn}
          aria-label={unread ? `Notificaciones, ${unread} sin leer` : "Notificaciones"}
        >
          <Bell size={22} aria-hidden="true" />
          {unread > 0 && (
            <span className={layout.bellBadge} aria-hidden="true">
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          className={styles.panel}
          align="end"
          sideOffset={8}
          collisionPadding={16}
          aria-labelledby={titleId}
        >
          <h2 className={styles.title} id={titleId}>
            Notificaciones
          </h2>

          {loading && <p className={ui.muted}>Cargando...</p>}
          {error && (
            <p className={ui.formError} role="alert">
              {error}
            </p>
          )}
          {data?.notifications.length === 0 && (
            <p className={ui.muted}>Todavía no tenés avisos.</p>
          )}
          {data && data.notifications.length > 0 && (
            <NotificationList
              notifications={data.notifications.slice(0, VISIBLE)}
              onSelect={close}
            />
          )}

          <Link to="/perfil#avisos" className={`${ui.btn} ${ui.btnOutline}`} onClick={close}>
            Ver todas
          </Link>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}