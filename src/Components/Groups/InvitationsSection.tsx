import { useId, useState } from "react";
import { Copy, Ticket } from "lucide-react";
import { postJson } from "../../Auth/Request";
import { useApi } from "../../Hooks/useApi";
import type {
  CreatedInvitation,
  GroupInvitation,
} from "../../Utils/GroupTypes";
import {
  formatDateTime,
  INVITATION_STATUS_LABEL,
} from "../../Utils/GroupLabels";
import ui from "../../Pages/Group.module.css";

type Props = { groupId: string };

const STATUS_CLASS: Record<GroupInvitation["status"], string> = {
  PENDING: ui.pillSoft,
  ACCEPTED: ui.pillGreen,
  REJECTED: ui.pillMuted,
  EXPIRED: ui.pillMuted,
};

export default function InvitationsSection({ groupId }: Props) {
  const titleId = useId();
  const listTitleId = useId();
  const {
    data: invitations,
    loading,
    error,
    reload,
  } = useApi<GroupInvitation[]>(`/groups/${groupId}/invitations`);
  const [creating, setCreating] = useState(false);
  const [created, setCreated] = useState<CreatedInvitation | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const create = async () => {
    setCreating(true);
    setCreateError(null);
    setCopied(null);
    try {
      // El rol no se elige: cada persona entra con el rol de su cuenta
      const { invitation } = await postJson<{ invitation: CreatedInvitation }>(
        `/groups/${groupId}/invitations`,
      );
      setCreated(invitation);
      reload();
    } catch (err) {
      setCreateError(
        err instanceof Error ? err.message : "No se pudo crear la invitación",
      );
    } finally {
      setCreating(false);
    }
  };

  const copy = async (text: string, what: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
    } catch {
      setCreateError(
        "No se pudo copiar. Seleccioná el texto y copialo a mano.",
      );
    }
  };

  return (
    <section className={ui.card} aria-labelledby={titleId}>
      <div className={ui.cardHeader}>
        <h2 id={titleId} className={ui.cardTitle}>
          <Ticket size={26} aria-hidden="true" /> Invitar a alguien
        </h2>
      </div>
      <p className={ui.cardText}>
        Generá un código de un solo uso. Dura 48 horas y la persona entra con el
        rol de su cuenta.
      </p>

      {createError && (
        <div className={ui.formError} role="alert">
          {createError}
        </div>
      )}

      <div className={ui.actions}>
        <button
          type="button"
          className={`${ui.btn} ${ui.btnPrimary}`}
          disabled={creating}
          onClick={create}
        >
          <Ticket size={20} aria-hidden="true" />
          {creating ? "Generando..." : "Generar código"}
        </button>
      </div>

      {created && (
        <div className={ui.codeBox}>
          <p className={ui.muted}>
            Vence el {formatDateTime(created.expiresAt)}
          </p>
          <p className={ui.code}>{created.code}</p>
          <div className={ui.actions}>
            <button
              type="button"
              className={`${ui.btn} ${ui.btnOutline}`}
              onClick={() => copy(created.code, "Código copiado")}
            >
              <Copy size={20} aria-hidden="true" /> Copiar código
            </button>
          </div>
          <div aria-live="polite">
            {copied && <p className={ui.success}>{copied}</p>}
          </div>
        </div>
      )}

      <h3 id={listTitleId} className={ui.cardTitle}>
        Invitaciones recientes
      </h3>
      {loading && !invitations && (
        <p className={ui.muted}>Cargando invitaciones...</p>
      )}
      {error && (
        <div className={ui.formError} role="alert">
          {error}
        </div>
      )}
      {invitations && invitations.length === 0 && (
        <p className={ui.muted}>Todavía no generaste invitaciones.</p>
      )}
      {invitations && invitations.length > 0 && (
        <ul className={ui.list} aria-labelledby={listTitleId}>
          {invitations.slice(0, 10).map((inv) => (
            <li key={inv._id} className={ui.item}>
              <div className={ui.row}>
                <div className={ui.rowText}>
                  <strong className={ui.codeInput}>{inv.code}</strong>
                  <span>Vence el {formatDateTime(inv.expiresAt)}</span>
                </div>
                <span className={`${ui.pill} ${STATUS_CLASS[inv.status]}`}>
                  {INVITATION_STATUS_LABEL[inv.status]}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
