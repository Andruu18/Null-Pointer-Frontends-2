import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import AppLayout from "../../Components/AppLayout/AppLayout";
import PermissionsPanel from "../../Components/Groups/PermissionsPanel";
import { getTokenPayload } from "../../Auth/token";
import { useApi } from "../../Hooks/useApi";
import type { MyGroup } from "../../Utils/GroupTypes";
import { getActiveGroup, pickActiveGroup } from "../../Utils/ActiveGroup";
import { getNav, getNavLabel } from "../../Utils/Navigation";
import ui from "../Group.module.css";

export default function Permissions() {
  const user = getTokenPayload();
  const { data: groups, loading, error, reload } = useApi<MyGroup[]>("/groups");
  const active = groups ? pickActiveGroup(groups) : null;
  const saved = loading && user?.role === "OLDER-ADULT" ? getActiveGroup() : null;
  const panelGroupId = active?.role === "OLDER-ADULT" ? active._id : saved?.id;

  return (
    <AppLayout nav={getNav(user?.role)} navLabel={getNavLabel(user?.role)}>
      <header className={ui.pageHeader}>
        <Link to="/grupo" className={ui.backLink}>
          <ArrowLeft size={20} aria-hidden="true" /> Volver a mi grupo
        </Link>
        <div className={ui.titleRow}>
          <h1>Quién puede ver qué</h1>
        </div>
        <p className={ui.lead}>
          Elegí qué información puede ver cada persona de{" "}
          {active?.name ?? saved?.name ?? "tu grupo"}. Los cambios se aplican en el momento.
        </p>
      </header>

      {loading && !saved && <p className={ui.muted}>Cargando...</p>}
      {error && (
        <div className={ui.formError} role="alert">
          {error}{" "}
          <button
            type="button"
            className={`${ui.btn} ${ui.btnGhost}`}
            onClick={reload}
          >
            Reintentar
          </button>
        </div>
      )}

      {groups && !active && (
        <section className={ui.card}>
          <p className={ui.cardText}>
            Primero tenés que sumarte a un grupo.{" "}
            <Link to="/invitacion">Ingresar un código de invitación</Link>
          </p>
        </section>
      )}

      {active && active.role !== "OLDER-ADULT" && (
        <section className={ui.card}>
          <p className={ui.cardText}>
            Esta pantalla es para la persona dueña de la información. En{" "}
            {active.name} tu rol es otro, así que los permisos los decide esa
            persona.
          </p>
        </section>
      )}

      {panelGroupId && user && (
        <PermissionsPanel
          key={panelGroupId}
          groupId={panelGroupId}
          personId={user.id}
        />
      )}
    </AppLayout>
  );
}