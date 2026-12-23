import { useState } from "react";
import { Link } from "react-router";
import { HeartHandshake, SlidersHorizontal, Ticket, Users } from "lucide-react";
import { getTokenPayload } from "../../Auth/token";
import { DASHBOARD_REFRESH, useApi } from "../../Hooks/useApi";
import type { MyGroup } from "../../Utils/GroupTypes";
import { getActiveGroup, setActiveGroup } from "../../Utils/ActiveGroup";
import { ROLE_LABEL } from "../../Utils/GroupLabels";
import { getInitials } from "../../Utils/Initials";
import { getGroupHomePath } from "../../Utils/Navigation";
import ui from "../../Pages/Dashboard.module.css";


// onSelect le avisa a la pantalla que se eligió otro grupo
type Props = { onSelect?: (groupId: string) => void };

export default function MyGroupsCard({ onSelect }: Props) {
  const user = getTokenPayload();
  const isPatient = user?.role === "OLDER-ADULT";
  const { data: groups, loading, error, reload } = useApi<MyGroup[]>("/groups", {
    refreshEvery: DASHBOARD_REFRESH,
  });
  const [activeId, setActiveId] = useState<string | null>(() => getActiveGroup()?.id ?? null);


  const active = groups ? (groups.find((g) => g._id === activeId) ?? groups[0] ?? null) : null;

  const select = (group: MyGroup) => {
    setActiveGroup({ id: group._id, name: group.name });
    setActiveId(group._id);
    onSelect?.(group._id);
  };

  return (
    <section className={`${ui.card} ${ui.cardCol}`} aria-labelledby="my-groups-title">
      <div className={ui.cardHeader}>
        <div className={ui.groupTitle}>
          <HeartHandshake size={28} aria-hidden="true" />
          <div>
            <h2 id="my-groups-title" className={ui.cardTitle}>
              {isPatient ? "Mi grupo familiar" : "Mis grupos familiares"}
            </h2>
            <p>
              {isPatient
                ? "Vos elegís qué puede ver cada integrante y podés cambiarlo cuando quieras."
                : "Tu acceso se valida por grupo y por lo que autoriza cada persona mayor."}
            </p>
          </div>
        </div>
        <div className={ui.headerActions}>
          {isPatient && groups && groups.length > 0 && (
            <Link to="/grupo/permisos" className={`${ui.btn} ${ui.btnOutline}`}>
              <SlidersHorizontal size={20} aria-hidden="true" />
              Elegir quién ve qué
            </Link>
          )}
          <Link to={getGroupHomePath(user?.role)} className={`${ui.btn} ${ui.btnOutline}`}>
            <Users size={20} aria-hidden="true" />
            {isPatient ? "Ver mi grupo" : "Ver mis grupos"}
          </Link>
        </div>
      </div>

      {loading && !groups && <p className={ui.lead}>Cargando tus grupos...</p>}
      {error && (
        <p role="alert" className={ui.lead}>
          {error}{" "}
          <button type="button" className={`${ui.btn} ${ui.btnOutline}`} onClick={reload}>
            Reintentar
          </button>
        </p>
      )}

      {groups && groups.length === 0 && (
        <div className={`${ui.row} ${ui.rowBoxed}`}>
          <span className={`${ui.circle} ${ui.tSoft}`} aria-hidden="true">
            <Ticket size={22} />
          </span>
          <div className={ui.rowText}>
            <strong>Todavía no pertenecés a ningún grupo</strong>
            <span>
              {isPatient
                ? "Pedile a tu familiar o cuidador/a un código de invitación."
                : "Creá uno o sumate con un código de invitación."}
            </span>
          </div>
          <Link to="/invitacion" className={`${ui.btn} ${ui.btnPrimary}`}>
            Tengo un código
          </Link>
        </div>
      )}

      {groups && groups.length > 0 && (
        <div className={ui.rows}>
          {groups.map((g) => {
            const isActive = g._id === active?._id;
            return (
              <div key={g._id} className={`${ui.row} ${ui.rowBoxed}`}>
                <span className={`${ui.circle} ${ui.tPrimary}`} aria-hidden="true">
                  {getInitials(g.name)}
                </span>
                <div className={ui.rowText}>
                  <strong>{g.name}</strong>
                  <span>
                    Tu rol: {ROLE_LABEL[g.role]}
                    {g.isAdmin && " · Administrador/a"}
                  </span>
                </div>
                {isActive ? (
                  <span className={`${ui.pill} ${ui.pillGreen}`}>Activo</span>
                ) : (
                  <button
                    type="button"
                    className={`${ui.btn} ${ui.btnOutline}`}
                    aria-label={`Usar ${g.name} como grupo activo`}
                    onClick={() => select(g)}
                  >
                    Usar este grupo
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}