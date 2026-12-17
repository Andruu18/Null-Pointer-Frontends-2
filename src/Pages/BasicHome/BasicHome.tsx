import { useNavigate } from "react-router";
import { clearToken, getTokenPayload } from "../../Auth/token";
import styles from "./BasicHome.module.css";

const ROLE_LABEL = {
  CAREGIVER: "Cuidador/a",
  FAMILY: "Familiar",
  "OLDER-ADULT": "Paciente",
} as const;

// TEMPORAL: se usa para cuidador y familiar hasta que existan sus pantallas
export default function BasicHome() {
  const navigate = useNavigate();
  const user = getTokenPayload();

  const handleLogout = () => {
    clearToken();
    navigate("/login", { replace: true });
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.avatar} aria-hidden="true">
          {user?.name.charAt(0).toUpperCase()}
        </div>
        <h1>
          Hola, {user?.name} {user?.lastname}
        </h1>
        {user && <span className={styles.role}>{ROLE_LABEL[user.role]}</span>}
        <p className={styles.email}>{user?.email}</p>
        <button className={styles.logoutBtn} onClick={handleLogout}>
          Cerrar sesión
        </button>
      </div>
    </div>
  );
}