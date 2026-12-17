import { getTokenPayload } from "../../Auth/token";
import BasicHome from "../BasicHome/BasicHome";
import CaregiverHome from "../CaregiverHome/CaregiverHome"
import FamilyHome from "../FamilyHome/FamilyHome";
import PacientHome from "../PacientHome/PacientHome";

export default function Home() {
  const user = getTokenPayload();

  if (user?.role === "OLDER-ADULT") return <PacientHome />;
  if (user?.role === "FAMILY") return <FamilyHome />;
  if (user?.role === "CAREGIVER") return <CaregiverHome />;
  return <BasicHome />; // por si llega un token con un rol desconocido
}