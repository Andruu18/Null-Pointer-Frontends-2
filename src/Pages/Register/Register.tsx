import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router";
import { isLoggedIn, type Role } from "../../Auth/token";
import { postJson } from "../../Auth/Request";
import styles from "./Register.module.css";

type RegisterForm = {
  name: string;
  lastname: string;
  email: string;
  phone: string;
  password: string;
  role: Role;
};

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
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>();

  if (isLoggedIn()) return <Navigate to="/" replace />;

  const onSubmit = async (data: RegisterForm) => {
    setServerError(null);
    try {
      await postJson("/register", data);
      navigate("/login", { replace: true });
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
          <div className={styles.field}>
            <label htmlFor="name">Nombre</label>
            <input
              id="name"
              autoComplete="given-name"
              aria-invalid={errors.name ? "true" : "false"}
              {...register("name", { required: "El nombre es obligatorio" })}
            />
            {errors.name && (
              <p className={styles.fieldError} role="alert">{errors.name.message}</p>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="lastname">Apellido</label>
            <input
              id="lastname"
              autoComplete="family-name"
              aria-invalid={errors.lastname ? "true" : "false"}
              {...register("lastname", { required: "El apellido es obligatorio" })}
            />
            {errors.lastname && (
              <p className={styles.fieldError} role="alert">{errors.lastname.message}</p>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="email">Correo electrónico</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              aria-invalid={errors.email ? "true" : "false"}
              {...register("email", {
                required: "El correo es obligatorio",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "El correo no es válido",
                },
              })}
            />
            {errors.email && (
              <p className={styles.fieldError} role="alert">{errors.email.message}</p>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="phone">Teléfono</label>
            <input
              id="phone"
              type="tel"
              autoComplete="tel"
              aria-invalid={errors.phone ? "true" : "false"}
              {...register("phone", {
                required: "El teléfono es obligatorio",
                pattern: {
                  value: /^[0-9+\-\s()]{6,20}$/,
                  message: "El teléfono no es válido",
                },
              })}
            />
            {errors.phone && (
              <p className={styles.fieldError} role="alert">{errors.phone.message}</p>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="password">Contraseña (mínimo 8 caracteres)</label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              aria-invalid={errors.password ? "true" : "false"}
              {...register("password", {
                required: "La contraseña es obligatoria",
                minLength: { value: 8, message: "Mínimo 8 caracteres" },
              })}
            />
            {errors.password && (
              <p className={styles.fieldError} role="alert">{errors.password.message}</p>
            )}
          </div>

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
              <p className={styles.fieldError} role="alert">{errors.role.message}</p>
            )}
          </fieldset>

          {serverError && (
            <div className={styles.formError} role="alert">{serverError}</div>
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