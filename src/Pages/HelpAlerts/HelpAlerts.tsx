import AlertsList from "../../Components/Alerts/AlertsList";
import AppLayout from "../../Components/AppLayout/AppLayout";
import Observations from "../../Components/Care/Observations";
import { getTokenPayload } from "../../Auth/token";
import { useApi } from "../../Hooks/useApi";
import { pickActiveGroup } from "../../Utils/ActiveGroup";
import type { MyGroup } from "../../Utils/GroupTypes";
import { getNav, getNavLabel } from "../../Utils/Navigation";
import ui from "../Group.module.css";

export default function HelpAlerts() {
  const user = getTokenPayload();
  const isPerson = user?.role === "OLDER-ADULT";
  const { data: groups } = useApi<MyGroup[]>("/groups");
  const active = groups ? pickActiveGroup(groups) : null;

  return (
    <AppLayout nav={getNav(user?.role)} navLabel={getNavLabel(user?.role)}>
      <header className={ui.pageHeader}>
        <div className={ui.titleRow}>
          <h1>Alertas</h1>
        </div>
        <p className={ui.lead}>
          {isPerson
            ? "Tus pedidos de ayuda y quién los está atendiendo."
            : "Los pedidos de ayuda de quienes te eligieron como contacto."}
        </p>
      </header>

      <AlertsList />


      {isPerson && active && user && (
        <Observations key={active._id} groupId={active._id} personId={user.id} canWrite={false} />
      )}
    </AppLayout>
  );
}