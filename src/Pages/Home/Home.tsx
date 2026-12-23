import { getTokenPayload } from "../../Auth/token";
import NotificationsPrompt from "../../Components/Notifications/NotificationsPrompt";
import CaregiverHome from "../CaregiverHome/CaregiverHome";
import FamilyHome from "../FamilyHome/FamilyHome";
import PacientHome from "../PacientHome/PacientHome";

export default function Home() {
  const user = getTokenPayload();

  return (
    <>
      {user?.role === "OLDER-ADULT" && <PacientHome />}
      {user?.role === "FAMILY" && <FamilyHome />}
      {user?.role === "CAREGIVER" && <CaregiverHome />}
      <NotificationsPrompt />
    </>
  );
}