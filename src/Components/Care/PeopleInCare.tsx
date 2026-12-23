import { HeartHandshake } from "lucide-react";
import { DASHBOARD_REFRESH, useApi } from "../../Hooks/useApi";
import type { MyGroup, Person } from "../../Utils/GroupTypes";
import { getInitials } from "../../Utils/Initials";
import PersonMedication from "./PersonMedication";
import ui from "../../Pages/Dashboard.module.css";

type Props = {
  title: string;
  group: MyGroup;
};

// Adultos mayores del grupo activo
export default function PeopleInCare({ title, group }: Props) {
  const { data: people, loading, error, reload } = useApi<Person[]>(
    `/groups/${group._id}/people`,
    { refreshEvery: DASHBOARD_REFRESH },
  );

  return (
    <section className={`${ui.card} ${ui.cardCol}`} aria-labelledby="people-title">
      <div className={ui.cardHeader}>
        <h2 id="people-title" className={ui.cardTitle}>
          <HeartHandshake size={26} aria-hidden="true" /> {title}
        </h2>
        <span className={`${ui.pill} ${ui.pillSoft}`}>{group.name}</span>
      </div>

      {error && (
        <p role="alert" className={ui.lead}>
          {error}{" "}
          <button type="button" className={`${ui.btn} ${ui.btnOutline}`} onClick={reload}>
            Reintentar
          </button>
        </p>
      )}
      {loading ? (
        <p className={ui.lead}>Cargando personas...</p>
      ) : people?.length === 0 ? (
        <p className={ui.lead}>
          Todavía no hay personas mayores en este grupo. Invitalas desde Mis grupos.
        </p>
      ) : (
        people?.map((person) => (
          <article key={person.userId} className={ui.note}>
            <div className={ui.row}>
              <span className={`${ui.circle} ${ui.tPrimary}`} aria-hidden="true">
                {getInitials(`${person.name} ${person.lastname}`)}
              </span>
              <h3 className={ui.cardTitle}>
                {person.name} {person.lastname}
              </h3>
            </div>
            <PersonMedication groupId={group._id} person={person} />
          </article>
        ))
      )}
    </section>
  );
}
