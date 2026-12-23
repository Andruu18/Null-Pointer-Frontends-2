import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { isLoggedIn, setToken } from "../../Auth/token";
import { postJson } from "../../Auth/Request";
import { takeAfterLogin } from "../../Auth/AfteLogin";
import PasswordField from "../../Components/PasswordField/PasswordField";
import { USER_RULES } from "../../Utils/UserRules";
import styles from "./Login.module.css";

type LoginForm = { email: string; password: string };

export default function Login() {
  const navigate = useNavigate();
  const newEmail = (useLocation().state as { newEmail?: string } | null)?.newEmail;
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    mode: "onTouched", 
    defaultValues: { email: newEmail ?? "", password: "" },
  });

  if (isLoggedIn()) return <Navigate to="/" replace />;

  const onSubmit = async (data: LoginForm) => {
    setServerError(null);
    try {
      const body = await postJson<{ token?: string }>("/login", {
        ...data,
        email: data.email.trim(),
      });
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

        {newEmail && (
          <p className={styles.success} role="status">
            ¡Tu cuenta está lista! Ingresá con tu contraseña.
          </p>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className={styles.field}>
            <label htmlFor="email">Correo electrónico</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              aria-invalid={errors.email ? "true" : "false"}
              aria-describedby={errors.email ? "email-error" : undefined}
              {...register("email", USER_RULES.email)}
            />
            {errors.email && (
              <p id="email-error" className={styles.fieldError} role="alert">
                {errors.email.message}
              </p>
            )}
          </div>

          <PasswordField
            label="Contraseña"
            autoComplete="current-password"
            registration={register("password", { required: "La contraseña es obligatoria" })}
            error={errors.password?.message}
          />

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