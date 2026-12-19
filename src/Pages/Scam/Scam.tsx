import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import {
  Bell,
  House,
  Pill,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  User,
  Users,
} from "lucide-react";
import AppLayout, { type NavItem } from "../../Components/AppLayout/AppLayout";
import { getToken } from "../../Auth/token";
import ui from "../Dashboard.module.css";
import styles from "./Scam.module.css";

const API_URL = import.meta.env.VITE_API_URL;

type ScamForm = { message: string };

type ScamResult = {
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  reasons: string[];
  recommendations: string[];
  hiddenData: string[];
  disclaimer: string;
};

// Mismo menú que PacientHome
const NAV: NavItem[] = [
  { to: "/", label: "Mi día", icon: House, end: true },
  { to: "/medicacion", label: "Medicación", icon: Pill },
  { to: "/familia", label: "Mi familia", icon: Users },
  { to: "/estafa", label: "¿Es estafa?", icon: ShieldAlert },
  { to: "/alertas", label: "Alertas y SOS", icon: Bell },
  { to: "/perfil", label: "Mi perfil", icon: User },
];

// Ícono y texto además del color, para que se entienda sin distinguir colores
const RISK = {
  LOW: { title: "Riesgo bajo", icon: ShieldCheck, className: styles.low },
  MEDIUM: { title: "Riesgo medio: tené cuidado", icon: ShieldAlert, className: styles.medium },
  HIGH: { title: "Riesgo alto: puede ser una estafa", icon: ShieldX, className: styles.high },
};

export default function Scam() {
  const [result, setResult] = useState<ScamResult | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ScamForm>();

  // Bajamos hasta el resultado para que no quede escondido en pantallas chicas
  useEffect(() => {
    if (result) resultRef.current?.scrollIntoView();
  }, [result]);

  const onSubmit = async ({ message }: ScamForm) => {
    setServerError(null);
    setResult(null);
    try {
      const response = await fetch(`${API_URL}/scams/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ message: message.trim() }),
      });
      // Si la respuesta no es JSON, usamos un objeto vacío
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        setServerError(body.message ?? body.msg ?? "No se pudo analizar el mensaje");
        return;
      }
      setResult(body);
    } catch {
      // fetch falla solo si no hay conexión con el servidor
      setServerError("No se pudo conectar con el servidor. Probá de nuevo");
    }
  };

  const handleReset = () => {
    // setValue y no reset(): con reset, pegar el mismo mensaje otra vez no se detecta
    setValue("message", "");
    setResult(null);
    setServerError(null);
  };

  const risk = result && RISK[result.riskLevel];
  const RiskIcon = risk?.icon;

  return (
    <AppLayout nav={NAV} navLabel="Principal">
      <section className={ui.hero}>
        <h1>¿Es estafa?</h1>
        <p className={ui.lead}>
          Pegá el mensaje que recibiste o contanos qué te dijeron por teléfono.
        </p>
      </section>

      <section className={ui.card}>
        <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
          <label htmlFor="message">Mensaje a revisar</label>
          <p id="message-help" className={styles.help}>
            No escribas claves ni contraseñas.
          </p>
          <textarea
            id="message"
            rows={6}
            disabled={isSubmitting}
            aria-invalid={errors.message ? "true" : "false"}
            aria-describedby={errors.message ? "message-help message-error" : "message-help"}
            {...register("message", {
              validate: (value) => {
                const length = value.trim().length;
                if (length === 0) return "El mensaje es obligatorio";
                if (length < 10) return "El mensaje debe tener al menos 10 caracteres";
                if (length > 1000) return "El mensaje no puede superar 1000 caracteres";
                return true;
              },
            })}
          />
          {errors.message && (
            <p id="message-error" className={styles.fieldError} role="alert">
              {errors.message.message}
            </p>
          )}

          {serverError && (
            <p className={styles.formError} role="alert">
              {serverError}
            </p>
          )}

          <button
            className={`${ui.btn} ${ui.btnPrimary} ${ui.btnBlock}`}
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Analizando..." : "Analizar mensaje"}
          </button>
        </form>
      </section>

      {/* aria-live: el lector de pantalla avisa cuando aparece el resultado */}
      <div ref={resultRef} className={styles.result} aria-live="polite">
        {result && risk && RiskIcon && (
          <section className={`${ui.card} ${ui.cardCol}`} aria-labelledby="risk-title">
            <h2 id="risk-title" className={`${styles.risk} ${risk.className}`}>
              <RiskIcon size={34} aria-hidden="true" />
              {risk.title}
            </h2>

            <div>
              <h3 className={styles.subtitle}>Por qué</h3>
              <ul className={styles.list}>
                {result.reasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className={styles.subtitle}>Qué te recomendamos</h3>
              <ul className={styles.list}>
                {result.recommendations.map((recommendation) => (
                  <li key={recommendation}>{recommendation}</li>
                ))}
              </ul>
            </div>

            {result.hiddenData.length > 0 && (
              <p className={styles.help}>
                Para cuidarte, ocultamos los números y datos personales antes de analizar el mensaje.
              </p>
            )}

            <p className={styles.disclaimer}>{result.disclaimer}</p>

            <button
              className={`${ui.btn} ${ui.btnOutline}`}
              type="button"
              onClick={handleReset}
            >
              <RotateCcw size={20} aria-hidden="true" />
              Analizar otro mensaje
            </button>
          </section>
        )}
      </div>
    </AppLayout>
  );
}
