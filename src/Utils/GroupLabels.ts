import type { Role } from "../Auth/token";
import type { ConsentCategory, InvitationStatus } from "./GroupTypes";

export const ROLE_LABEL: Record<Role, string> = {
  CAREGIVER: "Cuidador/a",
  FAMILY: "Familiar",
  "OLDER-ADULT": "Adulto mayor",
};

export const ROLE_OPTIONS: { value: Role; label: string; help: string }[] = [
  { value: "FAMILY", label: "Familiar", help: "Acompaña y atiende alertas" },
  { value: "CAREGIVER", label: "Cuidador/a", help: "Gestiona agenda y medicación" },
  { value: "OLDER-ADULT", label: "Adulto mayor", help: "Dueño/a de su información" },
];

export const CATEGORIES: { value: ConsentCategory; label: string; help: string }[] = [
  { value: "AGENDA", label: "Agenda", help: "Actividades y turnos" },
  { value: "MEDICATION", label: "Medicación", help: "Remedios y tomas" },
  { value: "TRACKING", label: "Seguimiento", help: "Observaciones y cómo va tu día" },
  { value: "ALERTS", label: "Alertas", help: "Avisos y pedidos de ayuda" },
  { value: "LOCATION", label: "Ubicación", help: "Dónde estás en una emergencia" },
];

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