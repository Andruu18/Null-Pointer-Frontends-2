import { useId, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, History } from "lucide-react";
import AppLayout from "../../Components/AppLayout/AppLayout";
import type { Role } from "../../Auth/token";
import { getTokenPayload } from "../../Auth/token";
import { getJson } from "../../Auth/Request";
import { useApi } from "../../Hooks/useApi";
import type {
  GroupHistoryPage,
  GroupLogItem,
  MyGroup,
} from "../../Utils/GroupTypes";
import { pickActiveGroup } from "../../Utils/ActiveGroup";
import {
  describeAction,
  formatDateTime,
  HISTORY_FILTERS,
  matchesFilter,
  ROLE_LABEL,
  type HistoryFilter,
} from "../../Utils/GroupLabels";
import { getNav, getNavLabel } from "../../Utils/Navigation";
import ui from "../Group.module.css";

export default function GroupHistory() {
  const user = getTokenPayload();
  const { data: groups, loading, error, reload } = useApi<MyGroup[]>("/groups");
  const active = groups ? pickActiveGroup(groups) : null;

  return (
    <AppLayout nav={getNav(user?.role)} navLabel={getNavLabel(user?.role)}>
      <header className={ui.pageHeader}>
        <Link to="/grupo" className={ui.backLink}>
          <ArrowLeft size={20} aria-hidden="true" /> Volver a mi grupo
        </Link>
        <div className={ui.titleRow}>
          <h1>Historial de acciones</h1>
        </div>
        <p className={ui.lead}>
          Quién hizo cada cosa en {active?.name ?? "tu grupo"}, de lo más nuevo
          a lo más viejo.
        </p>
      </header>

      {loading && !groups && <p className={ui.muted}>Cargando...</p>}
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
            Todavía no pertenecés a ningún grupo.{" "}
            <Link to="/invitacion">Ingresar un código de invitación</Link>
          </p>
        </section>
      )}

      {active && !active.isAdmin && (
        <section className={ui.card}>
          <p className={ui.cardText}>
            El historial de acciones lo pueden ver solo quienes administran{" "}
            {active.name}.
          </p>
        </section>
      )}

      {active && active.isAdmin && (
        <HistoryList key={active._id} groupId={active._id} />
      )}
    </AppLayout>
  );
}

// ---------- Lista con filtros y "Ver más" ----------
function HistoryList({ groupId }: { groupId: string }) {
  const titleId = useId();
  const filterLabelId = useId();
  const path = `/groups/${groupId}/history`;
  const first = useApi<GroupHistoryPage>(path);

  // Páginas que se traen con "Ver más"
  const [more, setMore] = useState<GroupLogItem[]>([]);
  const [nextBefore, setNextBefore] = useState<string | null | undefined>(
    undefined,
  );
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState<string | null>(null);
  const [filter, setFilter] = useState<HistoryFilter>("ALL");

  const items = [...(first.data?.items ?? []), ...more];
  // Mientras no se pidió "Ver más", la página siguiente es la de la primera respuesta
  const cursor =
    nextBefore === undefined ? (first.data?.nextBefore ?? null) : nextBefore;
  const visible = items.filter((item) => matchesFilter(item.action, filter));

  const loadMore = async () => {
    if (!cursor) return;
    setLoadingMore(true);
    setMoreError(null);
    try {
      const page = await getJson<GroupHistoryPage>(
        `${path}?before=${encodeURIComponent(cursor)}`,
      );
      setMore((prev) => [...prev, ...page.items]);
      setNextBefore(page.nextBefore);
    } catch (err) {
      setMoreError(
        err instanceof Error ? err.message : "No se pudo cargar más historial",
      );
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <section className={ui.card} aria-labelledby={titleId}>
      <h2 id={titleId} className={ui.cardTitle}>
        <History size={26} aria-hidden="true" /> Actividad del grupo
      </h2>

      <div className={ui.filterRow}>
        <span id={filterLabelId} className={ui.srOnly}>
          Filtrar el historial
        </span>
        <div
          role="group"
          aria-labelledby={filterLabelId}
          className={ui.actions}
        >
          {HISTORY_FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              className={`${ui.btn} ${ui.btnOutline} ${ui.filterBtn}`}
              aria-pressed={filter === f.value}
              onClick={() => setFilter(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {first.loading && !first.data && (
        <p className={ui.muted}>Cargando historial...</p>
      )}
      {first.error && (
        <div className={ui.formError} role="alert">
          {first.error}
        </div>
      )}

      {first.data && visible.length === 0 && (
        <p className={ui.muted}>
          {items.length === 0
            ? "Todavía no hay acciones registradas."
            : "No hay acciones de este tipo en lo que se cargó."}
        </p>
      )}

      {visible.length > 0 && (
        <ul className={ui.history}>
          {visible.map((item) => (
            <li key={item._id}>
              <p>
                <strong>
                  {item.performedBy?.name ?? "Integrante eliminado"}
                </strong>{" "}
                <span
                  className={`${ui.pill} ${ui.pillSmall} ${ROLE_PILL[item.performedByRole]}`}
                >
                  {ROLE_LABEL[item.performedByRole]}
                </span>{" "}
                {describeAction(item)}
              </p>
              <time dateTime={item.date}>{formatDateTime(item.date)}</time>
            </li>
          ))}
        </ul>
      )}

      {moreError && (
        <div className={ui.formError} role="alert">
          {moreError}
        </div>
      )}

      {cursor && (
        <div className={ui.actions}>
          <button
            type="button"
            className={`${ui.btn} ${ui.btnOutline}`}
            disabled={loadingMore}
            onClick={loadMore}
          >
            {loadingMore ? "Cargando..." : "Ver más"}
          </button>
        </div>
      )}
    </section>
  );
}

// Color de la etiqueta según el rol de quien hizo la acción
const ROLE_PILL: Record<Role, string> = {
  "OLDER-ADULT": ui.pillWine,
  CAREGIVER: ui.pillGreen,
  FAMILY: ui.pillSoft,
};
