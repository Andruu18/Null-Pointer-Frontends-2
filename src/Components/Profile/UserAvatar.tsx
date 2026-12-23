import { Link } from "react-router";
import { getTokenPayload } from "../../Auth/token";
import { useAvatar } from "../../Utils/Avatar";
import styles from "./UserAvatar.module.css";


export default function UserAvatar({ large = false }: { large?: boolean }) {
  const user = getTokenPayload();
  const avatar = useAvatar();
  const initials = `${user?.name?.charAt(0) ?? ""}${user?.lastname?.charAt(0) ?? ""}`.toUpperCase();

  return (
    <span className={`${styles.avatar} ${large ? styles.large : ""}`} aria-hidden="true">
      {avatar ? <img src={avatar} alt="" /> : initials}
    </span>
  );
}


export function ProfileLink() {
  const user = getTokenPayload();

  return (
    <Link
      to="/perfil"
      className={styles.link}
      aria-label={`Mi perfil: ${user?.name ?? ""} ${user?.lastname ?? ""}`}
    >
      <UserAvatar />
    </Link>
  );
}