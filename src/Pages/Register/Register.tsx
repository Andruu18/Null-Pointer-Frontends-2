import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router";
import { Check, Circle } from "lucide-react";
import { isLoggedIn, type Role } from "../../Auth/token";
import { postJson } from "../../Auth/Request";
import PasswordField from "../../Components/PasswordField/PasswordField";
import { newPasswordRules, PASSWORD_CHECKS, USER_RULES } from "../../Utils/UserRules";
import styles from "./Register.module.css";

type RegisterForm = {
  name: string;
  lastname: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  role: Role;
};

const FIELDS = [
  { name: "name", label: "Nombre", type: "text", autoComplete: "given-name" },
  { name: "lastname", label: "Apellido", type: "text", autoComplete: "family-name" },
  { name: "email", label: "Correo electrónico", type: "email", autoComplete: "email" },
  { name: "phone", label: "Teléfono (con código de área)", type: "tel", autoComplete: "tel" },
] as const;

const ROLES: { value: Role; label: string; help: string }[] = [
  { value: "CAREGIVER", label: "Cuidador/a", help: "Gestiono agenda y medicación" },
  { value: "FAMILY", label: "Familiar", help: "Acompaño y atiendo alertas" },
  { value: "OLDER-ADULT", label: "Paciente / Adulto mayor", help: "Quiero organizar mi día" },
];

export default function Register() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    mode: "onTouched",
    defaultValues: { password: "", confirmPassword: "" },
  });
  const password = useWatch({ control, name: "password" });

  if (isLoggedIn()) return <Navigate to="/" replace />;

  const onSubmit = async (data: RegisterForm) => {
    setServerError(null);
    const { name, lastname, phone, password, role } = data;
    const email = data.email.trim();
    try {
      await postJson("/register", { name, lastname, email, phone, password, role });
      navigate("/login", { replace: true, state: { newEmail: email } });
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : "No se pudo conectar con el servidor",
      );
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h1>Crear cuenta</h1>
          <p>Completá tus datos para usar Cerca</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {FIELDS.map((field) => {
            const error = errors[field.name];
            return (
              <div key={field.name} className={styles.field}>
                <label htmlFor={field.name}>{field.label}</label>
                <input
                  id={field.name}
                  type={field.type}
                  autoComplete={field.autoComplete}
                  aria-invalid={error ? "true" : "false"}
                  aria-describedby={error ? `${field.name}-error` : undefined}
                  {...register(field.name, USER_RULES[field.name])}
                />
                {error && (
                  <p id={`${field.name}-error`} className={styles.fieldError} role="alert">
                    {error.message}
                  </p>
                )}
              </div>
            );
          })}

          <PasswordField
            label="Contraseña"
            autoComplete="new-password"
            registration={register("password", {
              ...newPasswordRules,
              deps: ["confirmPassword"],
            })}
            error={errors.password?.message}
            describedBy="password-checks"
          />
          <ul id="password-checks" className={styles.checks}>
            {PASSWORD_CHECKS.map(({ label, test }) => {
              const ok = test(password);
              return (
                <li key={label} className={ok ? styles.checkOk : undefined}>
                  {ok ? (
                    <Check size={18} aria-label="Listo:" />
                  ) : (
                    <Circle size={18} aria-label="Falta:" />
                  )}
                  {label}
                </li>
              );
            })}
          </ul>

          <PasswordField
            label="Repetí la contraseña"
            autoComplete="new-password"
            registration={register("confirmPassword", {
              required: "Repetí la contraseña",
              validate: (value, form) =>
                value === form.password || "Las contraseñas no coinciden",
            })}
            error={errors.confirmPassword?.message}
          />

          <fieldset className={styles.roleGroup}>
            <legend>¿Cómo vas a usar Cerca?</legend>
            {ROLES.map((r) => (
              <label key={r.value} className={styles.roleOption}>
                <input
                  type="radio"
                  value={r.value}
                  {...register("role", { required: "Elegí tu perfil" })}
                />
                <span>
                  <strong>{r.label}</strong>
                  <small>{r.help}</small>
                </span>
              </label>
            ))}
            {errors.role && (
              <p className={styles.fieldError} role="alert">
                {errors.role.message}
              </p>
            )}
          </fieldset>

          {serverError && (
            <div className={styles.formError} role="alert">
              {serverError}
            </div>
          )}

          <button className={styles.submitBtn} type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Creando..." : "Crear cuenta"}
          </button>
        </form>

        <p className={styles.footer}>
          ¿Ya tenés cuenta? <Link to="/login">Iniciar sesión</Link>
        </p>
      </div>
    </div>
  );
}