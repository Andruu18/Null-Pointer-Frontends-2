import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router";
import { isLoggedIn,setToken } from "../../Auth/token";
import { postJson } from "../../Auth/Request";
import { takeAfterLogin } from "../../Auth/AfteLogin";
import styles from "./Login.module.css";

type LoginForm = { email: string; password: string };

export default function Login() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>();

  if (isLoggedIn()) return <Navigate to="/" replace />;

  const onSubmit = async (data: LoginForm) => {
    setServerError(null);
    try {
      const body = await postJson<{ token?: string }>("/login", data);
      if (!body.token) {
        setServerError("El servidor no devolvió un token");
        return;
      }
      setToken(body.token);
      navigate(takeAfterLogin(), { replace: true });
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
          <h1>Bienvenido/a</h1>
          <p>Iniciá sesión para continuar</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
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
              <p className={styles.fieldError} role="alert">
                {errors.email.message}
              </p>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              aria-invalid={errors.password ? "true" : "false"}
              {...register("password", {
                required: "La contraseña es obligatoria",
              })}
            />
            {errors.password && (
              <p className={styles.fieldError} role="alert">
                {errors.password.message}
              </p>
            )}
          </div>

          {serverError && (
            <div className={styles.formError} role="alert">
              {serverError}
            </div>
          )}

          <button className={styles.submitBtn} type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Ingresando..." : "Iniciar sesión"}
          </button>
        </form>

        <p className={styles.footer}>
          ¿No tenés cuenta? <Link to="/register">Crear cuenta</Link>
        </p>
      </div>
    </div>
  );
}