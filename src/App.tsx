import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import ProtectedRoute from "./Auth/ProtectedRoute";
import GroupDetail from "./Pages/GroupDetail/GroupDetail";
import Home from "./Pages/Home/Home";
import JoinGroup from "./Pages/JoinGroup/JoinGroup";
import Login from "./Pages/Login/Login";
import MyGroups from "./Pages/MyGroups/MyGroups";
import Permissions from "./Pages/Permissions/Permissions";
import Register from "./Pages/Register/Register";
import RoleRoute from "./Auth/RoleRoute";
import Scam from "./Pages/Scam/Scam";
import GroupHistory from "./Pages/GroupHistory/GroupHistory";
import Medication from "./Pages/Medication/Medication";
import Profile from "./Pages/Profile/Profile";
import Agenda from "./Pages/Agenda/Agenda";
import Alerts from "./Pages/Alerts/Alerts";
import HelpAlerts from "./Pages/HelpAlerts/HelpAlerts";
import History from "./Pages/History/History";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Home />} />
          <Route path="/grupo/historial" element={<GroupHistory />} />
          <Route path="/grupos" element={<MyGroups />} />
          <Route path="/grupo" element={<GroupDetail />} />
          <Route path="/grupo/permisos" element={<Permissions />} />
          <Route path="/perfil" element={<Profile />} />
          <Route path="/alertas" element={<HelpAlerts />} />
          <Route path="/invitacion" element={<JoinGroup />} />
          <Route path="/ajustes" element={<Navigate to="/perfil" replace />} />
          <Route element={<RoleRoute roles={["OLDER-ADULT"]} />}>
            <Route path="/estafa" element={<Scam />} />
          </Route>
          <Route element={<RoleRoute roles={["OLDER-ADULT", "CAREGIVER"]} />}>
            <Route path="/medicacion" element={<Medication />} />
            <Route path="/agenda" element={<Agenda />} />
          </Route>
          <Route element={<RoleRoute roles={["CAREGIVER", "FAMILY"]} />}>
            <Route path="/seguimiento" element={<Alerts />} />
          </Route>
          <Route path="/historial" element={<History />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}