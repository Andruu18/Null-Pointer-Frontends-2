import { useEffect, useId, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import {
  ArrowLeftRight,
  History,
  Lock,
  Pencil,
  Plus,
  ShieldCheck,
  Ticket,
  Trash2,
} from "lucide-react";
import AppLayout from "../../Components/AppLayout/AppLayout";
import CreateGroupForm from "../../Components/Groups/CreateGroupForm";
import InvitationsSection from "../../Components/Groups/InvitationsSection";
import MembersSection from "../../Components/Groups/MembersSection";
import { deleteJson, patchJson } from "../../Auth/Request";
import { getTokenPayload } from "../../Auth/token";
import { useApi } from "../../Hooks/useApi";
import type { Member, MyGroup } from "../../Utils/GroupTypes";
import {
  clearActiveGroup,
  getActiveGroup,
  pickActiveGroup,
  setActiveGroup,
} from "../../Utils/ActiveGroup";
import { ROLE_LABEL } from "../../Utils/GroupLabels";
import { getNav, getNavLabel } from "../../Utils/Navigation";
import ui from "../Group.module.css";

export default function GroupDetail() {
  const navigate = useNavigate();
  const user = getTokenPayload();
  const { data: groups, loading, error, reload } = useApi<MyGroup[]>("/groups");

  const active = groups ? pickActiveGroup(groups) : null;
  // Pide los integrantes del último grupo a la vez que la lista de grupos, para no esperar dos veces
  const savedId = getActiveGroup()?.id;
  useApi<Member[]>(`/groups/${savedId}/members`, { enabled: Boolean(savedId) });
  const activeId = active?._id;
  const activeName = active?.name;

  // Guarda el grupo que se está mostrando como grupo activo del dispositivo
  useEffect(() => {
    if (activeId && activeName)
      setActiveGroup({ id: activeId, name: activeName });
  }, [activeId, activeName]);

  const handleCreated = (group: { _id: string; name: string }) => {
    setActiveGroup({ id: group._id, name: group.name });
    reload();
  };

  // Al eliminar el grupo se vuelve a "Mis grupos"
  const handleDeleted = () => {
    clearActiveGroup();
    navigate("/grupos", { replace: true });
  };

  return (
    <AppLayout nav={getNav(user?.role)} navLabel={getNavLabel(user?.role)}>
      {loading && !groups && <p className={ui.muted}>Cargando tu grupo...</p>}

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
        <NoGroup
          canCreate={user?.role !== "OLDER-ADULT"}
          onCreated={handleCreated}
        />
      )}

      {active && (
        <>
          <header className={ui.pageHeader}>
            <div className={ui.titleRow}>
              <h1>{active.name}</h1>
              {active.isAdmin && (
                <span className={`${ui.pill} ${ui.pillWine}`}>
                  Administrador/a
                </span>
              )}
            </div>
            <p className={ui.lead}>
              Tu rol en este grupo: {ROLE_LABEL[active.role]}
            </p>
            <div className={ui.actions}>
              {active.isAdmin && (
                <RenameGroup
                  key={active.name}
                  groupId={active._id}
                  currentName={active.name}
                  onRenamed={reload}
                />
              )}
              {groups && groups.length > 1 && (
                <button
                  type="button"
                  className={`${ui.btn} ${ui.btnOutline}`}
                  onClick={() => navigate("/grupos")}
                >
                  <ArrowLeftRight size={20} aria-hidden="true" /> Cambiar de
                  grupo
                </button>
              )}
              {active.isAdmin && (
                <Link
                  to="/grupo/historial"
                  className={`${ui.btn} ${ui.btnOutline}`}
                >
                  <History size={20} aria-hidden="true" /> Historial de acciones
                </Link>
              )}
              {active.role !== "OLDER-ADULT" && (
                <Link
                  to="/invitacion"
                  className={`${ui.btn} ${ui.btnOutline}`}
                >
                  <Ticket size={20} aria-hidden="true" /> Unirme a otro grupo
                </Link>
              )}
            </div>
          </header>

          {active.role === "OLDER-ADULT" ? (
            <section className={`${ui.card} ${ui.cardTint}`}>
              <h2 className={ui.cardTitle}>
                <ShieldCheck size={26} aria-hidden="true" /> Quién puede ver qué
              </h2>
              <p className={ui.cardText}>
                Pertenecer al grupo no le da acceso a nadie a tu información.
                Vos elegís qué ve cada persona y podés cambiarlo cuando quieras.
              </p>
              <div className={ui.actions}>
                <Link
                  to="/grupo/permisos"
                  className={`${ui.btn} ${ui.btnPrimary}`}
                >
                  Elegir quién ve qué
                </Link>
              </div>
            </section>
          ) : (
            <section className={`${ui.card} ${ui.cardCream}`}>
              <h2 className={ui.cardTitle}>
                <Lock size={24} aria-hidden="true" /> Privacidad
              </h2>
              <p className={ui.cardText}>
                Para ver la agenda, la medicación o el seguimiento de una
                persona, esa persona tiene que autorizarte desde su cuenta.
              </p>
            </section>
          )}

          <MembersSection
            key={`members-${active._id}`}
            groupId={active._id}
            myId={user?.id ?? ""}
            isAdmin={active.isAdmin}
            creatorId={active.createdBy?._id}
            onSelfChanged={reload}
          />

          {active.isAdmin && (
            <InvitationsSection
              key={`inv-${active._id}`}
              groupId={active._id}
            />
          )}

          {/* Solo quien creó el grupo puede eliminarlo */}
          {user && active.createdBy?._id === user.id && (
            <DeleteGroup
              key={`delete-${active._id}`}
              groupId={active._id}
              groupName={active.name}
              onDeleted={handleDeleted}
            />
          )}
        </>
      )}
    </AppLayout>
  );
}

// ---------- Sin grupo todavía ----------
function NoGroup({
  canCreate,
  onCreated,
}: {
  canCreate: boolean;
  onCreated: (group: { _id: string; name: string }) => void;
}) {
  const createTitleId = useId();
  const joinTitleId = useId();

  return (
    <>
      <header className={ui.pageHeader}>
        <div className={ui.titleRow}>
          <h1>Mi grupo</h1>
        </div>
        <p className={ui.lead}>
          Todavía no pertenecés a ningún grupo.{" "}
          {canCreate
            ? "Podés crear uno o sumarte con un código de invitación."
            : "Pedile a tu familiar o cuidador/a un código de invitación."}
        </p>
      </header>

      <div className={ui.grid2}>
        <section
          className={`${ui.card} ${ui.cardTint}`}
          aria-labelledby={joinTitleId}
        >
          <h2 id={joinTitleId} className={ui.cardTitle}>
            <Ticket size={26} aria-hidden="true" /> Tengo un código
          </h2>
          <p className={ui.cardText}>
            Ingresá el código que te pasaron para sumarte.
          </p>
          <div className={ui.actions}>
            <Link to="/invitacion" className={`${ui.btn} ${ui.btnPrimary}`}>
              Ingresar código
            </Link>
          </div>
        </section>

        {canCreate && (
          <section className={ui.card} aria-labelledby={createTitleId}>
            <h2 id={createTitleId} className={ui.cardTitle}>
              <Plus size={26} aria-hidden="true" /> Crear un grupo
            </h2>
            <p className={ui.cardText}>
              Vas a quedar como administrador/a y podés invitar a tu familia.
            </p>
            <CreateGroupForm onCreated={onCreated} />
          </section>
        )}
      </div>
    </>
  );
}

// ---------- Editar el nombre (solo administradores) ----------
function RenameGroup({
  groupId,
  currentName,
  onRenamed,
}: {
  groupId: string;
  currentName: string;
  onRenamed: () => void;
}) {
  const inputId = useId();
  const errorId = useId();
  const [editing, setEditing] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ name: string }>({ defaultValues: { name: currentName } });

  const onSubmit = async ({ name }: { name: string }) => {
    setServerError(null);
    try {
      await patchJson(`/groups/${groupId}`, { name: name.trim() });
      setEditing(false);
      onRenamed();
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : "No se pudo cambiar el nombre",
      );
    }
  };

  if (!editing) {
    return (
      <button
        type="button"
        className={`${ui.btn} ${ui.btnOutline}`}
        onClick={() => setEditing(true)}
      >
        <Pencil size={20} aria-hidden="true" /> Editar nombre
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className={`${ui.form} ${ui.card}`}
    >
      <div className={ui.field}>
        <label htmlFor={inputId}>Nuevo nombre del grupo</label>
        <input
          id={inputId}
          autoFocus
          maxLength={60}
          aria-invalid={errors.name ? "true" : "false"}
          aria-describedby={errors.name ? errorId : undefined}
          {...register("name", {
            required: "El nombre es obligatorio",
            validate: (value) =>
              value.trim().length >= 2 || "Mínimo 2 caracteres",
            maxLength: { value: 60, message: "Máximo 60 caracteres" },
          })}
        />
        {errors.name && (
          <p id={errorId} className={ui.fieldError} role="alert">
            {errors.name.message}
          </p>
        )}
      </div>
      {serverError && (
        <div className={ui.formError} role="alert">
          {serverError}
        </div>
      )}
      <div className={ui.actions}>
        <button
          type="submit"
          className={`${ui.btn} ${ui.btnPrimary}`}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Guardando..." : "Guardar"}
        </button>
        <button
          type="button"
          className={`${ui.btn} ${ui.btnGhost}`}
          onClick={() => setEditing(false)}
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}

// ---------- Eliminar el grupo (solo quien lo creó) ----------
function DeleteGroup({
  groupId,
  groupName,
  onDeleted,
}: {
  groupId: string;
  groupName: string;
  onDeleted: () => void;
}) {
  const titleId = useId();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const remove = async () => {
    setDeleting(true);
    setError(null);
    try {
      await deleteJson(`/groups/${groupId}`);
      onDeleted();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo eliminar el grupo",
      );
      setDeleting(false);
    }
  };

  return (
    <section className={ui.card} aria-labelledby={titleId}>
      <h2 id={titleId} className={ui.cardTitle}>
        <Trash2 size={24} aria-hidden="true" /> Eliminar grupo
      </h2>
      <p className={ui.cardText}>
        Como creaste este grupo, podés eliminarlo. Todos los integrantes pierden
        el acceso y se borran las invitaciones y los permisos. No se puede
        deshacer.
      </p>

      {error && (
        <div className={ui.formError} role="alert">
          {error}
        </div>
      )}

      {!confirming ? (
        <div className={ui.actions}>
          <button
            type="button"
            className={`${ui.btn} ${ui.btnDangerOutline}`}
            onClick={() => setConfirming(true)}
          >
            <Trash2 size={20} aria-hidden="true" /> Eliminar grupo
          </button>
        </div>
      ) : (
        <div
          className={ui.confirm}
          role="group"
          aria-label={`Confirmar eliminar ${groupName}`}
        >
          <p>¿Seguro que querés eliminar {groupName}? No se puede deshacer.</p>
          <button
            type="button"
            className={`${ui.btn} ${ui.btnDanger}`}
            disabled={deleting}
            onClick={remove}
          >
            {deleting ? "Eliminando..." : "Sí, eliminar"}
          </button>
          <button
            type="button"
            className={`${ui.btn} ${ui.btnGhost}`}
            disabled={deleting}
            onClick={() => setConfirming(false)}
          >
            Cancelar
          </button>
        </div>
      )}
    </section>
  );
}