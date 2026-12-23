import { Link } from "react-router";
import styles from "./NotificationsMenu.module.css";

export type Notification = {
  _id: string;
  title: string;
  body: string;
  url: string;
  readAt?: string;
  createdAt: string;
};

export type NotificationsData = { notifications: Notification[]; unread: number };

const formatDate = (value: string) => {
  const date = new Date(value);
  const time = date.toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const isToday = date.toDateString() === new Date().toDateString();
  return isToday ? `Hoy, ${time}` : `${date.toLocaleDateString("es-AR")}, ${time}`;
};

type Props = {
  notifications: Notification[];
  onSelect?: () => void;
};

// La misma lista en la campana y en el historial de Mi perfil
export default function NotificationList({ notifications, onSelect }: Props) {
  return (
    <ul className={styles.list}>
      {notifications.map((n) => (
        <li key={n._id}>
          <Link
            to={n.url}
            className={`${styles.item} ${n.readAt ? "" : styles.unread}`}
            onClick={onSelect}
          >
            <strong>{n.title}</strong>
            <span>{n.body}</span>
            <time dateTime={n.createdAt}>
              {formatDate(n.createdAt)}
              {!n.readAt && " · Nueva"}
            </time>
          </Link>
        </li>
      ))}
    </ul>
  );
}