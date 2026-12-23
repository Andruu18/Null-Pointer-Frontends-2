import type { Treatment } from "./TreatmentTypes";


export const getCurrentTreatments = (treatments: Treatment[]) => {
  const today = new Date().toLocaleDateString("en-CA");
  return treatments.filter(
    (t) =>
      t.startDate.slice(0, 10) <= today &&
      (!t.endDate || t.endDate.slice(0, 10) >= today),
  );
};
