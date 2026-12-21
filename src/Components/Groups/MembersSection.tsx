import { useId, useState } from "react";
import { Shield, ShieldOff, UserMinus, Users } from "lucide-react";
import { deleteJson, patchJson } from "../../Auth/Request";
import { useApi } from "../../Hooks/useApi";
import type { Member } from "../../Utils/GroupTypes";
import { ROLE_LABEL } from "../../Utils/GroupLabels";
import { getInitials } from "../../Utils/Initials";
import ui from "../../Pages/Group.module.css";

type Props = {
  groupId: string;
  myId: string;
  isAdmin: boolean; // si quien mira administra el grupo
  creatorId?: string; // quien creó el grupo: nadie más lo puede quitar
  onSelfChanged: () => void; // cuando el admin se cambia a sí mismo, se recarga la página
};

export default function MembersSection({
  groupId,
  myId,
  isAdmin,
  creatorId,
  onSelfChanged,
}: Props) {
  const titleId = useId();
  const { data: members, loading, error, reload } = useApi<Member[]>(
    `/groups/${groupId}/members`,
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const run = async (member: Member, action: () => Promise<unknown>, success: string) => {
    setBusyId(member.userId);
    setActionError(null);
    setNotice(null);
    try {
      await action();
      setNotice(success);
      setConfirmId(null);
      reload();
      if (member.userId === myId) onSelfChanged();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "No se pudo completar la acción");
    } finally {
      setBusyId(null);
    }
  };

  const toggleAdmin = (member: Member) =>
    run(
      member,
      () =>
        patchJson(`/groups/${groupId}/members/${member.userId}`, {
          isAdmin: !member.isAdmin,
        }),
      member.isAdmin
        ? `${member.name} ya no administra el grupo.`
        : `${member.name} ahora administra el grupo.`,
    );

  const revoke = (member: Member) =>
    run(
      member,
      () => deleteJson(`/groups/${groupId}/members/${member.userId}`),
      `${member.name} ya no tiene acceso al grupo.`,
    );

  return (
    <section className={ui.card} aria-labelledby={titleId}>
      <div className={ui.cardHeader}>
        <h2 id={titleId} className={ui.cardTitle}>
          <Users size={26} aria-hidden="true" /> Integrantes
        </h2>
        {members && (
          <span className={`${ui.pill} ${ui.pillSoft}`}>
            {members.length} {members.length === 1 ? "persona" : "personas"}
          </span>
        )}
      </div>

      {loading && !members && <p className={ui.muted}>Cargando integrantes...</p>}
      {error && (
        <div className={ui.formError} role="alert">
          {error}
        </div>
      )}

      {/* Los avisos de éxito se anuncian sin mover el foco */}
      <div aria-live="polite">{notice && <p className={ui.success}>{notice}</p>}</div>
      {actionError && (
        <div className={ui.formError} role="alert">
          {actionError}
        </div>
      )}

      {members && (
        <ul className={ui.list}>
          {members.map((m) => {
            const isMe = m.userId === myId;
            const isCreator = m.userId === creatorId;
            const busy = busyId === m.userId;
            const fullName = `${m.name} ${m.lastname}`;

            return (
              <li key={m.userId} className={ui.item}>
                <div className={ui.row}>
                  <span
                    className={`${ui.avatar} ${m.isAdmin ? ui.avatarAdmin : ""}`}
                    aria-hidden="true"
                  >
                    {getInitials(fullName)}
                  </span>
                  <div className={ui.rowText}>
                    <strong>
                      {fullName}
                      {isMe && " (vos)"}
                    </strong>
                    <span>
                      {ROLE_LABEL[m.role]}
                      {m.isAdmin && " · Administrador/a"}
                      {isCreator && " · Creó el grupo"}
                    </span>
                  </div>
                </div>

                {isAdmin && (
                  <div className={ui.actions}>
                    {/* Al creador solo él mismo puede quitarse el admin */}
                    {(isMe || !isCreator || !m.isAdmin) && (
                      <button
                        type="button"
                        className={`${ui.btn} ${ui.btnOutline}`}
                        disabled={busy}
                        onClick={() => toggleAdmin(m)}
                      >
                        {m.isAdmin ? (
                          <ShieldOff size={20} aria-hidden="true" />
                        ) : (
                          <Shield size={20} aria-hidden="true" />
                        )}
                        {m.isAdmin ? "Quitar administrador" : "Hacer administrador"}
                      </button>
                    )}

                    {/* Al creador solo lo saca él mismo, con "Salir del grupo" */}
                    {confirmId !== m.userId && (isMe || !isCreator) && (
                      <button
                        type="button"
                        className={`${ui.btn} ${ui.btnDangerOutline}`}
                        disabled={busy}
                        onClick={() => setConfirmId(m.userId)}
                      >
                        <UserMinus size={20} aria-hidden="true" />
                        {isMe ? "Salir del grupo" : "Quitar del grupo"}
                      </button>
                    )}
                  </div>
                )}

                {isAdmin && confirmId === m.userId && (
                  <div className={ui.confirm} role="group" aria-label={`Confirmar quitar a ${fullName}`}>
                    <p>
                      {isMe
                        ? "¿Querés salir del grupo? Vas a perder el acceso enseguida."
                        : `¿Quitar a ${m.name} del grupo? Pierde el acceso enseguida, junto con los permisos que tenía.`}
                    </p>
                    <button
                      type="button"
                      className={`${ui.btn} ${ui.btnDanger}`}
                      disabled={busy}
                      onClick={() => revoke(m)}
                    >
                      {busy ? "Quitando..." : "Sí, quitar"}
                    </button>
                    <button
                      type="button"
                      className={`${ui.btn} ${ui.btnGhost}`}
                      disabled={busy}
                      onClick={() => setConfirmId(null)}
                    >
                      Cancelar
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {!isAdmin && (
        <p className={ui.muted}>
          Para sumar a alguien, pedile un código de invitación a quien administra el grupo.
        </p>
      )}
    </section>
  );
}