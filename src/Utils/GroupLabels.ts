import type { Role } from "../Auth/token";
import type {
  ConsentCategory,
  GroupAction,
  GroupLogItem,
  InvitationStatus,
} from "./GroupTypes";

export const ROLE_LABEL: Record<Role, string> = {
  CAREGIVER: "Cuidador/a",
  FAMILY: "Familiar",
  "OLDER-ADULT": "Adulto mayor",
};

// Los permisos que se pueden elegir
export const CATEGORIES: { value: ConsentCategory; label: string; help: string }[] = [
  { value: "AGENDA", label: "Agenda", help: "Actividades y turnos" },
  { value: "MEDICATION", label: "Medicación", help: "Remedios y tomas" },
  { value: "TRACKING", label: "Seguimiento", help: "Observaciones y cómo va tu día" },
  { value: "ALERTS", label: "Alertas", help: "Avisos y pedidos de ayuda" },
];

// Ubicación queda acá para los cambios viejos que aparecen en el historial
export const CATEGORY_LABEL: Record<ConsentCategory, string> = {
  AGENDA: "Agenda",
  MEDICATION: "Medicación",
  TRACKING: "Seguimiento",
  ALERTS: "Alertas",
  LOCATION: "Ubicación",
};

export const INVITATION_STATUS_LABEL: Record<InvitationStatus, string> = {
  PENDING: "Pendiente",
  ACCEPTED: "Aceptada",
  REJECTED: "Rechazada",
  EXPIRED: "Vencida",
};

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

// En los permisos, "detail" trae la categoría (AGENDA, MEDICATION...)
const categoryName = (detail: string | null) =>
  detail && detail in CATEGORY_LABEL
    ? CATEGORY_LABEL[detail as ConsentCategory].toLowerCase()
    : "una categoría";

export const describeAction = (item: GroupLogItem) => {
  const target = item.target?.name ?? "un integrante";
  switch (item.action) {
    case "GROUP-CREATED":
      return "creó el grupo";
    case "GROUP-RENAMED":
      return item.detail
        ? `cambió el nombre del grupo a "${item.detail}"`
        : "cambió el nombre del grupo";
    case "INVITATION-CREATED":
      return "generó un código de invitación";
    case "INVITATION-ACCEPTED":
      return "se unió al grupo";
    case "INVITATION-REJECTED":
      return "rechazó una invitación";
    case "ADMIN-GRANTED":
      return `hizo administrador/a a ${target}`;
    case "ADMIN-REVOKED":
      return `le quitó el administrador a ${target}`;
    case "MEMBER-REMOVED":
      return `quitó del grupo a ${target}`;
    case "MEMBER-LEFT":
      return "salió del grupo";
    case "CONSENT-GRANTED":
      return `le permitió ver ${categoryName(item.detail)} a ${target}`;
    case "CONSENT-REVOKED":
      return `le quitó el permiso de ver ${categoryName(item.detail)} a ${target}`;
  }
};

export type HistoryFilter = "ALL" | "MEMBERS" | "INVITATIONS" | "PERMISSIONS" | "GROUP";

export const HISTORY_FILTERS: { value: HistoryFilter; label: string }[] = [
  { value: "ALL", label: "Todo" },
  { value: "MEMBERS", label: "Integrantes" },
  { value: "INVITATIONS", label: "Invitaciones" },
  { value: "PERMISSIONS", label: "Permisos" },
  { value: "GROUP", label: "Grupo" },
];

export const matchesFilter = (action: GroupAction, filter: HistoryFilter) => {
  if (filter === "ALL") return true;
  if (filter === "INVITATIONS") return action.startsWith("INVITATION-");
  if (filter === "PERMISSIONS") return action.startsWith("CONSENT-");
  if (filter === "GROUP") return action.startsWith("GROUP-");
  return action.startsWith("ADMIN-") || action.startsWith("MEMBER-");
};