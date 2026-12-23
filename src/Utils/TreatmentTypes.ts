// Un tratamiento, tal como lo devuelve GET /groups/:groupId/people/:personId/treatments
export type Treatment = {
  _id: string;
  name: string;
  dose: string;
  instructions: string;
  startDate: string;
  endDate?: string;
};
