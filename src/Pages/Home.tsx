import { getTokenPayload } from "../Auth/token";
import BasicHome from "./BasicHome";
import PatientHome from "./PacientHome";

export default function Home() {
  const user = getTokenPayload();

  if (user?.role === "OLDER-ADULT") return <PatientHome />;

  // Cuando existan, reemplazá por:
  // if (user?.role === "FAMILY") return <FamilyHome />;
  // if (user?.role === "CAREGIVER") return <CaregiverHome />;
  return <BasicHome />;
}