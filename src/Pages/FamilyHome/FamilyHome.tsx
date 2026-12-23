import { useState } from "react";
import { NavLink } from "react-router";
import { Ticket, Users } from "lucide-react";
import AppLayout from "../../Components/AppLayout/AppLayout";
import PeopleInCare from "../../Components/Care/PeopleInCare";
import MyGroupsCard from "../../Components/Groups/MyGroupCard";
import { getTokenPayload } from "../../Auth/token";
import { DASHBOARD_REFRESH, useApi } from "../../Hooks/useApi";
import { getActiveGroup } from "../../Utils/ActiveGroup";
import type { MyGroup } from "../../Utils/GroupTypes";
import { getNav, getNavLabel } from "../../Utils/Navigation";
import ui from "../Dashboard.module.css";

export default function FamilyHome() {
  const user = getTokenPayload();
  const { data: groups } = useApi<MyGroup[]>("/groups", { refreshEvery: DASHBOARD_REFRESH });
  // El grupo elegido se guarda acá para actualizar el resumen cuando cambia
  const [activeId, setActiveId] = useState(getActiveGroup()?.id);
  const activeGroup = groups?.find((group) => group._id === activeId) ?? groups?.[0];

  return (
    <AppLayout nav={getNav(user?.role)} navLabel={getNavLabel(user?.role)}>
      <section className={ui.hero}>
        <div className={ui.titleRow}>
          <h1>¡Hola, {user?.name}!</h1>
        </div>
        <p className={ui.lead}>
          Este es el resumen de hoy para acompañar a tu familiar respetando su privacidad.
        </p>
      </section>

      <div className={ui.grid}>
        <div className={`${ui.stack} ${ui.span8}`}>
          {activeGroup && <PeopleInCare title="Tus familiares" group={activeGroup} />}
          <MyGroupsCard onSelect={setActiveId} />
        </div>

        <div className={`${ui.stack} ${ui.span4}`}>
          <section className={`${ui.card} ${ui.cardTint} ${ui.cardCol}`} aria-labelledby="quick-title">
            <h2 id="quick-title" className={ui.cardTitle}>
              Accesos rápidos
            </h2>
            <div className={ui.quickGrid}>
              <NavLink to="/grupos" className={ui.quickTile}>
                <Users size={28} aria-hidden="true" />
                <span>Mis grupos</span>
              </NavLink>
              <NavLink to="/invitacion" className={ui.quickTile}>
                <Ticket size={28} aria-hidden="true" />
                <span>Tengo un código</span>
              </NavLink>
            </div>
          </section>
        </div>
      </div>
    </AppLayout>
  );
}
