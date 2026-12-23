import {
  Activity,
  Bell,
  CalendarDays,
  ClipboardList,
  History,
  House,
  Pill,
  ShieldAlert,
  User,
  Users,
} from "lucide-react";
import type { Role } from "../Auth/token";
import type { NavItem } from "../Components/AppLayout/AppLayout";


const PATIENT_NAV: NavItem[] = [
  { to: "/", label: "Mi día", icon: House, end: true },
  { to: "/medicacion", label: "Medicación", icon: Pill },
  { to: "/alertas", label: "Alertas y SOS", icon: Bell },
  { to: "/agenda", label: "Agenda", icon: CalendarDays },
  { to: "/grupo", label: "Mi grupo", icon: Users },
  { to: "/estafa", label: "¿Es estafa?", icon: ShieldAlert },
  { to: "/perfil", label: "Mi perfil", icon: User },
];

const FAMILY_NAV: NavItem[] = [
  { to: "/", label: "Resumen familiar", icon: House, end: true },
  { to: "/alertas", label: "Alertas", icon: Bell },
  { to: "/seguimiento", label: "Seguimiento", icon: Activity },
  { to: "/historial", label: "Historial", icon: History },
  { to: "/grupos", label: "Mis grupos", icon: Users },
  { to: "/perfil", label: "Mi perfil", icon: User },
];

const CAREGIVER_NAV: NavItem[] = [
  { to: "/", label: "Panel de cuidados", icon: House, end: true },
  { to: "/medicacion", label: "Medicación", icon: Pill },
  { to: "/agenda", label: "Agenda", icon: CalendarDays },
  { to: "/grupos", label: "Mis grupos", icon: Users },
  { to: "/seguimiento", label: "Seguimiento", icon: ClipboardList },
  { to: "/historial", label: "Historial", icon: History },
  { to: "/alertas", label: "Alertas", icon: Bell },
  { to: "/perfil", label: "Mi perfil", icon: User },
];

export const getNav = (role?: Role): NavItem[] => {
  if (role === "OLDER-ADULT") return PATIENT_NAV;
  if (role === "CAREGIVER") return CAREGIVER_NAV;
  return FAMILY_NAV;
};

export const getNavLabel = (role?: Role): string => {
  if (role === "OLDER-ADULT") return "Principal";
  if (role === "CAREGIVER") return "Navegación de cuidador";
  return "Navegación familiar";
};


export const getGroupHomePath = (role?: Role) => (role === "OLDER-ADULT" ? "/grupo" : "/grupos");