import type { Treatment } from "./TreatmentTypes";

// Tratamientos vigentes hoy: ya empezaron y no terminaron (el último día cuenta).
// Se compara solo el día ("2026-12-23"), sin la hora
export const getCurrentTreatments = (treatments: Treatment[]) => {
  const today = new Date().toLocaleDateString("en-CA");
  return treatments.filter(
    (t) =>
      t.startDate.slice(0, 10) <= today &&
      (!t.endDate || t.endDate.slice(0, 10) >= today),
  );
};
