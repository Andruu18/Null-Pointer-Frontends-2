type AlertPerson = { _id: string; name: string; lastname: string };

export type AlertStatus = "OPEN" | "ACKNOWLEDGED" | "RESOLVED";

export type HelpAlert = {
  _id: string;
  status: AlertStatus;
  createdAt: string;
  person: AlertPerson | null;
  recipients: AlertPerson[];
  acknowledgedBy?: AlertPerson | null;
  acknowledgedAt?: string;
  resolvedBy?: AlertPerson | null;
  resolvedAt?: string;
};

export const ALERTS_REFRESH = 5_000;