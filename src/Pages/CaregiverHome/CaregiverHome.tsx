import { useState } from "react";
import { NavLink } from "react-router";
import { Pill, Settings, Ticket, Users } from "lucide-react";
import AppLayout from "../../Components/AppLayout/AppLayout";
import PeopleInCare from "../../Components/Care/PeopleInCare";
import MyGroupsCard from "../../Components/Groups/MyGroupCard";
import { getTokenPayload } from "../../Auth/token";
import { DASHBOARD_REFRESH, useApi } from "../../Hooks/useApi";
import { getActiveGroup } from "../../Utils/ActiveGroup";
import type { MyGroup } from "../../Utils/GroupTypes";
import { getNav, getNavLabel } from "../../Utils/Navigation";
import ui from "../Dashboard.module.css";

export default function CaregiverHome() {
  const user = getTokenPayload();
  const { data: groups } = useApi<MyGroup[]>("/groups", { refreshEvery: DASHBOARD_REFRESH });
  // El grupo elegido se guarda acá para actualizar el panel cuando cambia
  const [activeId, setActiveId] = useState(getActiveGroup()?.id);
  const activeGroup = groups?.find((group) => group._id === activeId) ?? groups?.[0];

  return (
    <AppLayout nav={getNav(user?.role)} navLabel={getNavLabel(user?.role)}>
      <section className={ui.hero}>
        <div className={ui.titleRow}>
          <h1>¡Hola, {user?.name}!</h1>
        </div>
        <p className={ui.lead}>Acá ves lo que cada persona te autorizó a acompañar.</p>
      </section>

      <div className={ui.grid}>
        <div className={`${ui.stack} ${ui.span8}`}>
          {activeGroup && <PeopleInCare title="Personas a tu cargo" group={activeGroup} />}
          <MyGroupsCard onSelect={setActiveId} />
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
              <NavLink to="/grupos" className={ui.quickTile}>
                <Users size={28} aria-hidden="true" />
                <span>Mis grupos</span>
              </NavLink>
              <NavLink to="/invitacion" className={ui.quickTile}>
                <Ticket size={28} aria-hidden="true" />
                <span>Tengo un código</span>
              </NavLink>
              <NavLink to="/ajustes" className={ui.quickTile}>
                <Settings size={28} aria-hidden="true" />
                <span>Ajustes</span>
              </NavLink>
            </div>
          </section>
        </div>
      </div>
    </AppLayout>
  );
}
