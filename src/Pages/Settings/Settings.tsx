import AppLayout from "../../Components/AppLayout/AppLayout";
import AccessibilityCard from "../../Components/Accessibility/AccessibilityCard";
import NotificationsCard from "../../Components/Notifications/NotificationsCard";
import { getTokenPayload } from "../../Auth/token";
import { getNav, getNavLabel } from "../../Utils/Navigation";
import ui from "../Group.module.css";

export default function Settings() {
  const user = getTokenPayload();

  return (
    <AppLayout nav={getNav(user?.role)} navLabel={getNavLabel(user?.role)}>
      <header className={ui.pageHeader}>
        <div className={ui.titleRow}>
          <h1>Ajustes</h1>
        </div>
        <p className={ui.lead}>Elegí cómo querés ver Cerca y recibir los avisos.</p>
      </header>

      <AccessibilityCard />
      <NotificationsCard />
    </AppLayout>
  );
}