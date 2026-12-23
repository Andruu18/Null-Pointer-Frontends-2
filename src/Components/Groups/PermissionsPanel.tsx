import { useId, useState } from "react";
import { History, Lock } from "lucide-react";
import { putJson } from "../../Auth/Request";
import { useApi } from "../../Hooks/useApi";
import type {
  ConsentCategory,
  ConsentHistoryRow,
  ConsentRow,
  Member,
} from "../../Utils/GroupTypes";
import {
  CATEGORIES,
  CATEGORY_LABEL,
  formatDateTime,
  ROLE_LABEL,
} from "../../Utils/GroupLabels";
import { getInitials } from "../../Utils/Initials";
import SosContactsCard from "../SosContactsCard/SosContactsCard";
import ui from "../../Pages/Group.module.css";


const OTHER_CATEGORIES = CATEGORIES.filter((c) => c.value !== "ALERTS");
type Props = {
  groupId: string;
  personId: string;
};

export default function PermissionsPanel({ groupId, personId }: Props) {
  const historyTitleId = useId();
  const base = `/groups/${groupId}/people/${personId}`;

  const members = useApi<Member[]>(`/groups/${groupId}/members`);
  const consents = useApi<ConsentRow[]>(`${base}/consents`);
  const history = useApi<ConsentHistoryRow[]>(`${base}/consents/history`);

  // Cambios hechos en esta pantalla, para que el interruptor responda al instante
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const keyOf = (memberId: string, category: ConsentCategory) => `${memberId}:${category}`;

  const isGranted = (memberId: string, category: ConsentCategory) => {
    const key = keyOf(memberId, category);
    if (key in overrides) return overrides[key];
    return (
      consents.data?.some(
        (c) => c.memberId === memberId && c.category === category && c.granted,
      ) ?? false
    );
  };

  const toggle = async (member: Member, category: ConsentCategory) => {
    const key = keyOf(member.userId, category);
    const next = !isGranted(member.userId, category);

    setPendingKey(key);
    setError(null);
    setNotice(null);
    setOverrides((prev) => ({ ...prev, [key]: next }));

    try {
      await putJson(`${base}/consents`, {
        memberId: member.userId,
        category,
        granted: next,
      });
      setNotice(
        next
          ? `${member.name} ahora puede ver: ${CATEGORY_LABEL[category]}.`
          : `${member.name} ya no puede ver: ${CATEGORY_LABEL[category]}.`,
      );
      history.reload();
    } catch (err) {
      // Si falló, el interruptor vuelve a como estaba
      setOverrides((prev) => ({ ...prev, [key]: !next }));
      setError(err instanceof Error ? err.message : "No se pudo guardar el permiso");
    } finally {
      setPendingKey(null);
    }
  };

  const others = members.data?.filter((m) => m.userId !== personId) ?? [];
  const loading = (members.loading && !members.data) || (consents.loading && !consents.data);
  const loadError = members.error ?? consents.error;

  return (
    <>
    <SosContactsCard base={base} onChanged={history.reload} />
    <h2 className={ui.cardTitle}>Qué puede ver cada persona</h2>
      <div aria-live="polite">{notice && <p className={ui.success}>{notice}</p>}</div>
      {error && (
        <div className={ui.formError} role="alert">
          {error}
        </div>
      )}

      {loading && <p className={ui.muted}>Cargando permisos...</p>}
      {loadError && (
        <div className={ui.formError} role="alert">
          {loadError}
        </div>
      )}

      {!loading && !loadError && others.length === 0 && (
        <section className={ui.card}>
          <p className={ui.cardText}>
            Todavía no hay otras personas en el grupo. Cuando se sumen, vas a poder elegir qué
            puede ver cada una.
          </p>
        </section>
      )}

      {!loading &&
        !loadError &&
        others.map((m) => {
          const fullName = `${m.name} ${m.lastname}`;
          const cardTitleId = `perm-${m.userId}`;
          return (
            <section key={m.userId} className={ui.card} aria-labelledby={cardTitleId}>
              <div className={ui.row}>
                <span className={ui.avatar} aria-hidden="true">
                  {getInitials(fullName)}
                </span>
                <div className={ui.rowText}>
                  <strong id={cardTitleId}>{fullName}</strong>
                  <span>
                    {ROLE_LABEL[m.role]}
                    {m.isAdmin && " · Administrador/a"}
                  </span>
                </div>
              </div>

              <ul className={ui.switchList}>
                {OTHER_CATEGORIES.map((c) => {
                  const on = isGranted(m.userId, c.value);
                  const key = keyOf(m.userId, c.value);
                  return (
                    <li key={c.value} className={ui.switchRow}>
                      <div className={ui.rowText}>
                        <strong>{c.label}</strong>
                        <span>{c.help}</span>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={on}
                        aria-label={`${c.label} para ${m.name}`}
                        className={ui.switch}
                        disabled={pendingKey === key}
                        onClick={() => toggle(m, c.value)}
                      >
                        <span className={ui.switchTrack} aria-hidden="true">
                          <span className={ui.switchThumb} />
                        </span>
                        <span className={ui.switchText} aria-hidden="true">
                          {on ? "Puede ver" : "No puede ver"}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}

      <section className={ui.card} aria-labelledby={historyTitleId}>
        <h2 id={historyTitleId} className={ui.cardTitle}>
          <History size={26} aria-hidden="true" /> Historial de cambios
        </h2>
        {history.loading && !history.data && <p className={ui.muted}>Cargando historial...</p>}
        {history.error && (
          <div className={ui.formError} role="alert">
            {history.error}
          </div>
        )}
        {history.data && history.data.length === 0 && (
          <p className={ui.muted}>Todavía no hay cambios registrados.</p>
        )}
        {history.data && history.data.length > 0 && (
          <ul className={ui.history}>
            {history.data.slice(0, 20).map((h, i) => (
              <li key={`${h.date}-${i}`}>
                <p>
                  {h.reason === "MEMBERSHIP-REVOKED" ? (
                    <>
                      <Lock size={16} aria-hidden="true" /> {h.memberName} salió del grupo y
                      perdió el acceso a {CATEGORY_LABEL[h.category]}
                    </>
                  ) : (
                    <>
                      {h.performedBy} {h.granted ? "permitió" : "quitó"}{" "}
                      {CATEGORY_LABEL[h.category]} a {h.memberName}
                    </>
                  )}
                </p>
                <span>{formatDateTime(h.date)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}