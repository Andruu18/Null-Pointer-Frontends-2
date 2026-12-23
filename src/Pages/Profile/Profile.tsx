import { useState } from "react";
import AppLayout from "../../Components/AppLayout/AppLayout";
import AccessibilityCard from "../../Components/Accessibility/AccessibilityCard";
import NotificationsCard from "../../Components/Notifications/NotificationsCard";
import NotificationsHistory from "../../Components/Notifications/NotificationsHistory";
import ProfileCard, { type Profile as ProfileData } from "../../Components/Profile/ProfileCard";
import { getTokenPayload } from "../../Auth/token";
import { useApi } from "../../Hooks/useApi";
import { getNav, getNavLabel } from "../../Utils/Navigation";
import ui from "../Group.module.css";

export default function Profile() {
  const user = getTokenPayload();
  const { data: profile, loading, error, reload } = useApi<ProfileData>("/me");
  const [saves, setSaves] = useState(0); // cuántas veces guardó en esta visita

  const handleSaved = () => {
    setSaves((count) => count + 1);
    reload();
  };

  return (
    // Con la key, el menú y las iniciales de arriba toman el nombre nuevo
    <AppLayout key={saves} nav={getNav(user?.role)} navLabel={getNavLabel(user?.role)}>
      <header className={ui.pageHeader}>
        <div className={ui.titleRow}>
          <h1>Mi perfil</h1>
        </div>
        <p className={ui.lead}>Tus datos, cómo ves Cerca y qué avisos recibís.</p>
      </header>

      {saves > 0 && (
        <p className={ui.success} role="status">
          Guardamos tus datos.
        </p>
      )}
      {loading && <p className={ui.muted}>Cargando tus datos...</p>}
      {error && (
        <div className={ui.formError} role="alert">
          {error}{" "}
          <button type="button" className={`${ui.btn} ${ui.btnGhost}`} onClick={reload}>
            Reintentar
          </button>
        </div>
      )}

      {profile && <ProfileCard profile={profile} onSaved={handleSaved} />}
      <AccessibilityCard />
      <NotificationsCard />
      <NotificationsHistory />
    </AppLayout>
  );
}