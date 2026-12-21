import { useId, useState } from "react";
import { Link, useNavigate } from "react-router";
import { ChevronRight, Plus, Ticket, Users } from "lucide-react";
import AppLayout from "../../Components/AppLayout/AppLayout";
import CreateGroupForm from "../../Components/Groups/CreateGroupForm";
import { getTokenPayload } from "../../Auth/token";
import { useApi } from "../../Hooks/useApi";
import type { MyGroup } from "../../Utils/GroupTypes";
import { getActiveGroup, setActiveGroup } from "../../Utils/ActiveGroup";
import { ROLE_LABEL } from "../../Utils/GroupLabels";
import { getInitials } from "../../Utils/Initials";
import { getNav, getNavLabel } from "../../Utils/Navigation";
import ui from "../Group.module.css";

export default function MyGroups() {
  const navigate = useNavigate();
  const user = getTokenPayload();
  const listTitleId = useId();
  const createTitleId = useId();
  const joinTitleId = useId();

  const { data: groups, loading, error, reload } = useApi<MyGroup[]>("/groups");
  const [activeId, setActiveId] = useState<string | null>(
    () => getActiveGroup()?.id ?? null,
  );
  const [notice, setNotice] = useState<string | null>(null);

  // El paciente no crea grupos: entra por invitación
  const canCreate = user?.role !== "OLDER-ADULT";

  // Si el grupo guardado ya no está en la lista, el activo es el primero
  const active = groups
    ? (groups.find((g) => g._id === activeId) ?? groups[0] ?? null)
    : null;

  const select = (group: { _id: string; name: string }) => {
    setActiveGroup({ id: group._id, name: group.name });
    setActiveId(group._id);
    setNotice(`Ahora estás trabajando con ${group.name}.`);
  };

  const open = (group: MyGroup) => {
    setActiveGroup({ id: group._id, name: group.name });
    navigate("/grupo");
  };

  const handleCreated = (group: { _id: string; name: string }) => {
    select(group);
    setNotice(
      `Creaste ${group.name}. Ya podés invitar a tu familia desde "Ver grupo".`,
    );
    reload();
  };

  return (
    <AppLayout nav={getNav(user?.role)} navLabel={getNavLabel(user?.role)}>
      <header className={ui.pageHeader}>
        <div className={ui.titleRow}>
          <h1>Mis grupos</h1>
        </div>
        <p className={ui.lead}>
          Elegí con qué grupo querés trabajar. Tu acceso se valida en cada grupo
          por separado.
        </p>
      </header>

      <div aria-live="polite">
        {notice && <p className={ui.success}>{notice}</p>}
      </div>

      <section className={ui.card} aria-labelledby={listTitleId}>
        <h2 id={listTitleId} className={ui.cardTitle}>
          <Users size={26} aria-hidden="true" /> Grupos a los que pertenecés
        </h2>

        {loading && !groups && (
          <p className={ui.muted}>Cargando tus grupos...</p>
        )}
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
        {groups && groups.length === 0 && (
          <p className={ui.muted}>Todavía no pertenecés a ningún grupo.</p>
        )}

        {groups && groups.length > 0 && (
          <ul className={ui.list}>
            {groups.map((g) => {
              const isActive = g._id === active?._id;
              return (
                <li
                  key={g._id}
                  className={`${ui.item} ${isActive ? ui.itemActive : ""}`}
                >
                  <div className={ui.row}>
                    <span
                      className={`${ui.avatar} ${ui.avatarAdmin}`}
                      aria-hidden="true"
                    >
                      {getInitials(g.name)}
                    </span>
                    <div className={ui.rowText}>
                      <strong>{g.name}</strong>
                      <span>
                        Tu rol: {ROLE_LABEL[g.role]}
                        {g.isAdmin && " · Administrador/a"}
                      </span>
                      {g.createdBy && (
                        <span>
                          Creado por {g.createdBy.name} {g.createdBy.lastname}
                        </span>
                      )}
                    </div>
                    {isActive && (
                      <span className={`${ui.pill} ${ui.pillGreen}`}>
                        Activo
                      </span>
                    )}
                  </div>

                  <div className={ui.actions}>
                    {!isActive && (
                      <button
                        type="button"
                        className={`${ui.btn} ${ui.btnOutline}`}
                        aria-label={`Usar ${g.name} como grupo activo`}
                        onClick={() => select(g)}
                      >
                        Usar este grupo
                      </button>
                    )}
                    <button
                      type="button"
                      className={`${ui.btn} ${ui.btnPrimary}`}
                      aria-label={`Ver ${g.name}`}
                      onClick={() => open(g)}
                    >
                      Ver grupo <ChevronRight size={20} aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className={ui.grid2}>
        {canCreate && (
          <section className={ui.card} aria-labelledby={createTitleId}>
            <h2 id={createTitleId} className={ui.cardTitle}>
              <Plus size={26} aria-hidden="true" /> Crear un grupo
            </h2>
            <p className={ui.cardText}>
              Vas a quedar como administrador/a y podés invitar a tu familia.
            </p>
            <CreateGroupForm onCreated={handleCreated} />
          </section>
        )}

        <section
          className={`${ui.card} ${ui.cardTint}`}
          aria-labelledby={joinTitleId}
        >
          <h2 id={joinTitleId} className={ui.cardTitle}>
            <Ticket size={26} aria-hidden="true" /> ¿Te invitaron?
          </h2>
          <p className={ui.cardText}>
            Ingresá el código que te pasaron para sumarte a un grupo.
          </p>
          <div className={ui.actions}>
            <Link to="/invitacion" className={`${ui.btn} ${ui.btnOutline}`}>
              Tengo un código
            </Link>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
