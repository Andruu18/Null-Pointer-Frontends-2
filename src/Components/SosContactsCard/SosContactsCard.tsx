import { useId, useState } from "react";
import { Siren } from "lucide-react";
import { putJson } from "../../Auth/Request";
import type { Role } from "../../Auth/token";
import { useApi } from "../../Hooks/useApi";
import { ROLE_LABEL } from "../../Utils/GroupLabels";
import { getInitials } from "../../Utils/Initials";
import ui from "../../Pages/Group.module.css";
import styles from "./SosContactsCard.module.css";

type Contact = {
  userId: string;
  name: string;
  lastname: string;
  role: Role;
  chosen: boolean;
  hasDevice: boolean;
};

type Props = {
  base: string;
  onChanged: () => void; 
};

export default function SosContactsCard({ base, onChanged }: Props) {
  const titleId = useId();
  const { data: contacts, loading, error, reload } = useApi<Contact[]>(`${base}/contacts`);
  const [changes, setChanges] = useState<Record<string, boolean>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const isChosen = (contact: Contact) => changes[contact.userId] ?? contact.chosen;

  const toggle = async (contact: Contact) => {
    const next = !isChosen(contact);
    setBusyId(contact.userId);
    setNotice(null);
    setActionError(null);
    try {
      await putJson(`${base}/consents`, {
        memberId: contact.userId,
        category: "ALERTS",
        granted: next,
      });
      setChanges((prev) => ({ ...prev, [contact.userId]: next }));
      onChanged();
      setNotice(
        next
          ? `${contact.name} va a recibir tus pedidos de ayuda.`
          : `${contact.name} ya no va a recibir tus pedidos de ayuda.`,
      );
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "No se pudo guardar el cambio");
      reload();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className={`${ui.card} ${styles.card}`} aria-labelledby={titleId}>
      <h2 id={titleId} className={`${ui.cardTitle} ${styles.title}`}>
        <Siren size={32} aria-hidden="true" /> Quién recibe mi SOS
      </h2>
      <p className={ui.cardText}>
        Elegí a tus contactos de confianza. Solo ellos reciben tus pedidos de ayuda y alertas.
      </p>

      {loading && <p className={ui.muted}>Cargando contactos...</p>}
      {error && (
        <div className={ui.formError} role="alert">
          {error}{" "}
          <button type="button" className={`${ui.btn} ${ui.btnGhost}`} onClick={reload}>
            Reintentar
          </button>
        </div>
      )}

      <div aria-live="polite">{notice && <p className={ui.success}>{notice}</p>}</div>
      {actionError && (
        <div className={ui.formError} role="alert">
          {actionError}
        </div>
      )}

      {contacts?.length === 0 && (
        <p className={ui.cardText}>
          Todavía no hay familiares ni cuidadores en el grupo. Cuando se sumen, los vas a ver acá.
        </p>
      )}
      {contacts && contacts.length > 0 && !contacts.some(isChosen) && (
        <p className={ui.formError}>
          Todavía no elegiste a nadie. Si pedís ayuda, no le va a llegar a ninguna persona.
        </p>
      )}

      {contacts && contacts.length > 0 && (
        <ul className={ui.switchList}>
          {contacts.map((contact) => {
            const chosen = isChosen(contact);
            const fullName = `${contact.name} ${contact.lastname}`;
            return (
              <li key={contact.userId} className={ui.switchRow}>
                <span className={ui.avatar} aria-hidden="true">
                  {getInitials(fullName)}
                </span>
                <div className={ui.rowText}>
                  <strong>{fullName}</strong>
                  <span>{ROLE_LABEL[contact.role]}</span>
                  {chosen && !contact.hasDevice && (
                    <span>Todavía no activó las notificaciones. Pedile que las active.</span>
                  )}
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={chosen}
                  aria-label={`${fullName} recibe mi SOS`}
                  className={ui.switch}
                  disabled={busyId === contact.userId}
                  onClick={() => toggle(contact)}
                >
                  <span className={ui.switchTrack} aria-hidden="true">
                    <span className={ui.switchThumb} />
                  </span>
                  <span className={ui.switchText} aria-hidden="true">
                    {chosen ? "Recibe" : "No recibe"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}