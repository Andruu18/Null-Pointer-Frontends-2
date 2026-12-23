import { useState } from "react";
import AppLayout from "../../Components/AppLayout/AppLayout";
import Observations from "../../Components/Care/Observations";
import { getTokenPayload } from "../../Auth/token";
import { useApi } from "../../Hooks/useApi";
import { pickActiveGroup } from "../../Utils/ActiveGroup";
import type { MyGroup, Person } from "../../Utils/GroupTypes";
import { getNav, getNavLabel } from "../../Utils/Navigation";
import ui from "../Group.module.css";

function PeopleObservations({ groupId, canWrite }: { groupId: string; canWrite: boolean }) {
  const { data: people, loading, error } = useApi<Person[]>(`/groups/${groupId}/people`);
  const [selected, setSelected] = useState("");
  const personId = selected || people?.[0]?.userId;

  if (loading) return <p className={ui.muted}>Cargando...</p>;
  if (error) return <p className={ui.formError} role="alert">{error}</p>;
  if (!personId) return <p className={ui.muted}>No hay adultos mayores en este grupo.</p>;

  return (
    <>
      <div className={ui.field}>
        <label htmlFor="person">Persona</label>
        <select id="person" value={personId} onChange={(e) => setSelected(e.target.value)}>
          {people?.map((p) => (
            <option key={p.userId} value={p.userId}>{p.name} {p.lastname}</option>
          ))}
        </select>
      </div>
      <Observations key={personId} groupId={groupId} personId={personId} canWrite={canWrite} />
    </>
  );
}

export default function Alerts() {
  const user = getTokenPayload();
  const { data: groups, loading, error } = useApi<MyGroup[]>("/groups");
  const active = groups ? pickActiveGroup(groups) : null;

  return (
    <AppLayout nav={getNav(user?.role)} navLabel={getNavLabel(user?.role)}>
      <header className={ui.pageHeader}>
        <div className={ui.titleRow}>
          <h1>{user?.role === "OLDER-ADULT" ? "Alertas" : "Seguimiento"}</h1>
        </div>
        {active && <p className={ui.lead}>Grupo: {active.name}</p>}
      </header>

      {loading && <p className={ui.muted}>Cargando...</p>}
      {error && <p className={ui.formError} role="alert">{error}</p>}
      {groups && !active && <p className={ui.muted}>Primero tenés que sumarte a un grupo.</p>}

      {active && user?.role === "OLDER-ADULT" && (
        <Observations key={active._id} groupId={active._id} personId={user.id} canWrite={false} />
      )}
      {active && user && user.role !== "OLDER-ADULT" && (
        <PeopleObservations
          key={active._id}
          groupId={active._id}
          canWrite
        />
      )}
    </AppLayout>
  );
}