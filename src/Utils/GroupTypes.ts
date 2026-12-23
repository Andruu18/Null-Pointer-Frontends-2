import type { Role } from "../Auth/token";


export type MyGroup = {
  _id: string;
  name: string;
  role: Role; 
  isAdmin: boolean;
  createdAt: string;
  createdBy: { _id: string; name: string; lastname: string } | null;
};


export type Member = {
  userId: string;
  name: string;
  lastname: string;
  role: Role;
  isAdmin: boolean;
  joinedAt: string;
};

// Adulto mayor de un grupo, tal como lo devuelve GET /groups/:groupId/people
export type Person = {
  userId: string;
  name: string;
  lastname: string;
};

export type InvitationStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "EXPIRED";


export type GroupInvitation = {
  _id: string;
  code: string;
  status: InvitationStatus;
  expiresAt: string;
  createdAt: string;
};


export type CreatedInvitation = {
  _id: string;
  code: string;
  status: InvitationStatus;
  expiresAt: string;
};


export type InvitationPreview = {
  code: string;
  groupName: string;
  invitedBy: string;
  expiresAt: string;
};

export type ConsentCategory = "AGENDA" | "MEDICATION" | "TRACKING" | "ALERTS" | "LOCATION";


export type ConsentRow = {
  memberId: string;
  memberName: string;
  category: ConsentCategory;
  granted: boolean;
  updatedAt: string;
};


export type ConsentHistoryRow = {
  memberName: string;
  category: ConsentCategory;
  granted: boolean;
  performedBy: string;
  reason: string; 
  date: string;
};

export type GroupAction =
  | "GROUP-CREATED"
  | "GROUP-RENAMED"
  | "INVITATION-CREATED"
  | "INVITATION-ACCEPTED"
  | "INVITATION-REJECTED"
  | "ADMIN-GRANTED"
  | "ADMIN-REVOKED"
  | "MEMBER-REMOVED"
  | "MEMBER-LEFT"
  | "MEMBER-LEFT"
  | "CONSENT-GRANTED"
  | "CONSENT-REVOKED";

type LogPerson = { userId: string; name: string } | null;


export type GroupLogItem = {
  _id: string;
  action: GroupAction;
  performedBy: LogPerson;
  performedByRole: Role;
  target: LogPerson;
  detail: string | null;
  date: string;
};


export type GroupHistoryPage = {
  items: GroupLogItem[];
  nextBefore: string | null;
};