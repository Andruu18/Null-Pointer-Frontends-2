import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router";
import { Check, Ticket, X } from "lucide-react";
import AppLayout from "../../Components/AppLayout/AppLayout";
import type { Role } from "../../Auth/token";
import { getTokenPayload } from "../../Auth/token";
import { postJson } from "../../Auth/Request";
import { useApi } from "../../Hooks/UseApi";
import type { InvitationPreview } from "../../Utils/GroupTypes";
import { setActiveGroup } from "../../Utils/ActiveGroup";
import { formatDateTime, ROLE_LABEL } from "../../Utils/GroupLabels";
import { getNav, getNavLabel } from "../../Utils/Navigation";
import ui from "../Group/Group.module.css";

// Saca espacios y guiones, y pasa a mayúsculas: "abcd-2345" -> "ABCD2345"
const normalizeCode = (value: string) => value.replace(/[\s-]/g, "").toUpperCase();

export default function JoinGroup() {
  const { code } = useParams();
  const user = getTokenPayload();

  return (
    <AppLayout nav={getNav(user?.role)} navLabel={getNavLabel(user?.role)}>
      <header className={ui.pageHeader}>
        <div className={ui.titleRow}>
          <h1>Unirme a un grupo</h1>
        </div>
        <p className={ui.lead}>
          Con el código que te pasaron podés sumarte al grupo de tu familia.
        </p>
      </header>

      {code ? <InvitationCard key={code} code={normalizeCode(code)} /> : <EnterCode />}
    </AppLayout>
  );
}

// ---------- Paso 1: escribir el código ----------
function EnterCode() {
  const navigate = useNavigate();
  const inputId = useId();
  const errorId = useId();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<{ code: string }>();

  const onSubmit = ({ code }: { code: string }) => {
    navigate(`/invitacion/${encodeURIComponent(normalizeCode(code))}`);
  };

  return (
    <section className={ui.card}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className={ui.form}>
        <div className={ui.field}>
          <label htmlFor={inputId}>Código de invitación</label>
          <input
            id={inputId}
            className={ui.codeInput}
            autoComplete="off"
            autoCapitalize="characters"
            placeholder="ABCD2345"
            aria-invalid={errors.code ? "true" : "false"}
            aria-describedby={errors.code ? errorId : undefined}
            {...register("code", {
              required: "Escribí el código",
              validate: (value) =>
                /^[A-Z0-9]{8}$/.test(normalizeCode(value)) ||
                "El código tiene 8 letras y números",
            })}
          />
          {errors.code && (
            <p id={errorId} className={ui.fieldError} role="alert">
              {errors.code.message}
            </p>
          )}
        </div>
        <div className={ui.actions}>
          <button type="submit" className={`${ui.btn} ${ui.btnPrimary}`}>
            <Ticket size={20} aria-hidden="true" /> Buscar invitación
          </button>
        </div>
      </form>
    </section>
  );
}

// ---------- Paso 2: ver la invitación y decidir ----------
function InvitationCard({ code }: { code: string }) {
  const navigate = useNavigate();
  const titleId = useId();
  const path = `/invitations/${encodeURIComponent(code)}`;
  const { data: invitation, loading, error } = useApi<InvitationPreview>(path);
  const [status, setStatus] = useState<"idle" | "accepting" | "rejecting" | "rejected">("idle");
  const [actionError, setActionError] = useState<string | null>(null);

  const accept = async () => {
    setStatus("accepting");
    setActionError(null);
    try {
      const result = await postJson<{ groupId: string; groupName: string; role: Role }>(
        `${path}/accept`,
      );
      setActiveGroup({ id: result.groupId, name: result.groupName });
      navigate("/grupo", { replace: true });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "No se pudo aceptar la invitación");
      setStatus("idle");
    }
  };

  const reject = async () => {
    setStatus("rejecting");
    setActionError(null);
    try {
      await postJson(`${path}/reject`);
      setStatus("rejected");
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "No se pudo rechazar la invitación");
      setStatus("idle");
    }
  };

  if (loading && !invitation) {
    return <p className={ui.muted}>Buscando la invitación...</p>;
  }

  // Código inexistente, vencido o ya usado
  if (error || !invitation) {
    return (
      <section className={ui.card} aria-labelledby={titleId}>
        <h2 id={titleId} className={ui.cardTitle}>
          No pudimos usar este código
        </h2>
        <div className={ui.formError} role="alert">
          {error ?? "La invitación no existe"}
        </div>
        <p className={ui.cardText}>Pedile un código nuevo a quien te invitó.</p>
        <div className={ui.actions}>
          <Link to="/invitacion" className={`${ui.btn} ${ui.btnOutline}`}>
            Probar con otro código
          </Link>
        </div>
      </section>
    );
  }

  if (status === "rejected") {
    return (
      <section className={ui.card} aria-labelledby={titleId}>
        <h2 id={titleId} className={ui.cardTitle}>
          Rechazaste la invitación
        </h2>
        <p className={ui.cardText} role="status">
          No te sumaste a {invitation.groupName}. Si cambiás de idea, pedí un código nuevo.
        </p>
        <div className={ui.actions}>
          <Link to="/" className={`${ui.btn} ${ui.btnOutline}`}>
            Volver al inicio
          </Link>
        </div>
      </section>
    );
  }

  const busy = status !== "idle";

  return (
    <section className={`${ui.card} ${ui.cardCream}`} aria-labelledby={titleId}>
      <h2 id={titleId} className={ui.cardTitle}>
        {invitation.invitedBy
          ? `${invitation.invitedBy} te invitó a ${invitation.groupName}`
          : `Te invitaron a ${invitation.groupName}`}
      </h2>
      <p className={ui.cardText}>
        Vas a entrar como <strong>{ROLE_LABEL[invitation.role]}</strong>. El código vence el{" "}
        {formatDateTime(invitation.expiresAt)}.
      </p>
      <p className={ui.cardText}>
        Sumarte al grupo no te da acceso a la información de salud de nadie: cada persona decide
        qué compartir.
      </p>

      {actionError && (
        <div className={ui.formError} role="alert">
          {actionError}
        </div>
      )}

      <div className={ui.actions}>
        <button type="button" className={`${ui.btn} ${ui.btnPrimary}`} disabled={busy} onClick={accept}>
          <Check size={20} aria-hidden="true" />
          {status === "accepting" ? "Uniéndote..." : "Aceptar y unirme"}
        </button>
        <button type="button" className={`${ui.btn} ${ui.btnOutline}`} disabled={busy} onClick={reject}>
          <X size={20} aria-hidden="true" />
          {status === "rejecting" ? "Rechazando..." : "Rechazar"}
        </button>
      </div>
    </section>
  );
}