// Un tratamiento, tal como lo devuelve GET /groups/:groupId/people/:personId/treatments
export type Treatment = {
  times?: string[];
  days?: number[];
  _id: string;
  name: string;
  dose: string;
  instructions: string;
  startDate: string;
  endDate?: string;
  finishedAt?: string;
};
