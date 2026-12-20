import type { Role } from "../Auth/token";

// Respuesta de GET /groups
export type MyGroup = {
  _id: string;
  name: string;
  role: Role; // tu rol en este grupo
  isAdmin: boolean;
  createdAt: string;
  createdBy: { _id: string; name: string; lastname: string } | null;
};

// Respuesta de GET /groups/:groupId/members
export type Member = {
  userId: string;
  name: string;
  lastname: string;
  role: Role;
  isAdmin: boolean;
  joinedAt: string;
};

export type InvitationStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "EXPIRED";

// Respuesta de GET /groups/:groupId/invitations
export type GroupInvitation = {
  _id: string;
  code: string;
  role: Role;
  status: InvitationStatus;
  expiresAt: string;
  createdAt: string;
};

// Respuesta de POST /groups/:groupId/invitations (dentro de "invitation")
export type CreatedInvitation = {
  _id: string;
  code: string;
  role: Role;
  status: InvitationStatus;
  expiresAt: string;
};

// Respuesta de GET /invitations/:code
export type InvitationPreview = {
  code: string;
  groupName: string;
  role: Role;
  invitedBy: string;
  expiresAt: string;
};

export type ConsentCategory = "AGENDA" | "MEDICATION" | "TRACKING" | "ALERTS" | "LOCATION";

// Respuesta de GET /groups/:groupId/people/:personId/consents
export type ConsentRow = {
  memberId: string;
  memberName: string;
  category: ConsentCategory;
  granted: boolean;
  updatedAt: string;
};

// Respuesta de GET .../consents/history
export type ConsentHistoryRow = {
  memberName: string;
  category: ConsentCategory;
  granted: boolean;
  performedBy: string;
  reason: string; // MANUAL o MEMBERSHIP-REVOKED
  date: string;
};