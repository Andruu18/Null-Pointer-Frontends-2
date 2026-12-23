// Una ocurrencia de la agenda, tal como la devuelve GET /agenda/day
export type AgendaItem = {
  activityId: string;
  originalDate: string;
  title: string;
  place?: string;
  date: string;
  status: "PENDING" | "COMPLETED";
  completedAt?: string;
};
