import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import ProtectedRoute from "./Auth/ProtectedRoute";
import Home from "./Pages/Home/Home"
import Login from "./Pages/Login/Login"
import Register from "./Pages/Register/Register";
import RoleRoute from "./Auth/RoleRoute";
import Scam from "./Pages/Scam/Scam";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Home />} />
          <Route element={<RoleRoute roles={["OLDER-ADULT"]} />}>
            <Route path="/estafa" element={<Scam />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}