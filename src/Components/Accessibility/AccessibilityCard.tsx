import { useId } from "react";
import { Accessibility } from "lucide-react";
import AccessibilityOptions from "./AccessibilityOptions";
import ui from "../../Pages/Group.module.css";

export default function AccessibilityCard() {
  const titleId = useId();

  return (
    <section className={ui.card} aria-labelledby={titleId}>
      <h2 id={titleId} className={ui.cardTitle}>
        <Accessibility size={26} aria-hidden="true" /> Accesibilidad
      </h2>
      <AccessibilityOptions />
    </section>
  );
}