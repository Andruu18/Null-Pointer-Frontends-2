import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { Mail, Pencil, Phone, User } from "lucide-react";
import { putJson } from "../../Auth/Request";
import { setToken, type Role } from "../../Auth/token";
import { ROLE_LABEL } from "../../Utils/GroupLabels";
import PhotoEditor from "./PhotoEditor";
import ui from "../../Pages/Group.module.css";
import styles from "./ProfileCard.module.css";

type ProfileForm = { name: string; lastname: string; email: string; phone: string };
export type Profile = ProfileForm & { _id: string; role: Role };

const FIELDS = [
  { name: "name", label: "Nombre", type: "text", autoComplete: "given-name" },
  { name: "lastname", label: "Apellido", type: "text", autoComplete: "family-name" },
  { name: "email", label: "Correo electrónico", type: "email", autoComplete: "email" },
  { name: "phone", label: "Teléfono", type: "tel", autoComplete: "tel" },
] as const;

// Lo que se ve cuando no está editando
const DATA = [
  { name: "email", label: "Correo electrónico", icon: Mail },
  { name: "phone", label: "Teléfono", icon: Phone },
] as const;

// Los mismos controles que hace el servidor
const RULES = {
  name: { required: "El nombre es obligatorio" },
  lastname: { required: "El apellido es obligatorio" },
  email: {
    required: "El correo es obligatorio",
    pattern: { value: /^\s*[^\s@]+@[^\s@]+\.[^\s@]+\s*$/, message: "El correo no es válido" },
  },
  phone: {
    required: "El teléfono es obligatorio",
    pattern: { value: /^[0-9+\-\s()]{6,20}$/, message: "El teléfono no es válido" },
  },
};

type Props = {
  profile: Profile;
  onSaved: () => void;
};

export default function ProfileCard({ profile, onSaved }: Props) {
  const id = useId();
  const [editing, setEditing] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileForm>();

  const startEditing = () => {
    const { name, lastname, email, phone } = profile;
    reset({ name, lastname, email, phone });
    setServerError(null);
    setEditing(true);
  };

  const onSubmit = async (data: ProfileForm) => {
    setServerError(null);
    try {
      // El token nuevo trae el nombre actualizado, que se usa en toda la app
      const { token } = await putJson<{ token: string }>("/me", data);
      setToken(token);
      setEditing(false);
      onSaved();
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : "No se pudo actualizar el perfil",
      );
    }
  };

  return (
    <>
      <section className={styles.hero} aria-labelledby={`${id}-name`}>
        <div className={styles.banner} aria-hidden="true" />
        <div className={styles.heroBody}>
          <PhotoEditor>
            <div className={styles.identity}>
              <h2 id={`${id}-name`} className={styles.name}>
                {profile.name} {profile.lastname}
              </h2>
              <span className={`${ui.pill} ${ui.pillSoft}`}>{ROLE_LABEL[profile.role]}</span>
            </div>
          </PhotoEditor>
        </div>
      </section>

      <section className={ui.card} aria-labelledby={`${id}-title`}>
        <div className={ui.cardHeader}>
          <h2 id={`${id}-title`} className={ui.cardTitle}>
            <User size={26} aria-hidden="true" /> Mis datos
          </h2>
          {!editing && (
            <button
              type="button"
              className={`${ui.btn} ${ui.btnPrimary}`}
              onClick={startEditing}
            >
              <Pencil size={20} aria-hidden="true" /> Editar mis datos
            </button>
          )}
        </div>

        {!editing ? (
          <dl className={styles.data}>
            {DATA.map(({ name, label, icon: Icon }) => (
              <div key={name} className={styles.datum}>
                <span className={styles.datumIcon} aria-hidden="true">
                  <Icon size={22} />
                </span>
                <div className={styles.datumText}>
                  <dt>{label}</dt>
                  <dd>{profile[name]}</dd>
                </div>
              </div>
            ))}
          </dl>
        ) : (
          <form className={ui.form} onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className={styles.fields}>
              {FIELDS.map((field) => {
                const error = errors[field.name];
                const inputId = `${id}-${field.name}`;
                return (
                  <div key={field.name} className={ui.field}>
                    <label htmlFor={inputId}>{field.label}</label>
                    <input
                      id={inputId}
                      type={field.type}
                      autoComplete={field.autoComplete}
                      aria-invalid={error ? "true" : "false"}
                      aria-describedby={error ? `${inputId}-error` : undefined}
                      {...register(field.name, {
                        ...RULES[field.name],
                        validate: (value) =>
                          value.trim() !== "" || RULES[field.name].required,
                      })}
                    />
                    {error && (
                      <p id={`${inputId}-error`} className={ui.fieldError} role="alert">
                        {error.message}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {serverError && (
              <div className={ui.formError} role="alert">
                {serverError}
              </div>
            )}

            <div className={ui.actions}>
              <button
                type="submit"
                className={`${ui.btn} ${ui.btnPrimary}`}
                disabled={isSubmitting}
              >
                {isSubmitting ? "Guardando..." : "Guardar cambios"}
              </button>
              <button
                type="button"
                className={`${ui.btn} ${ui.btnOutline}`}
                disabled={isSubmitting}
                onClick={() => setEditing(false)}
              >
                Cancelar
              </button>
            </div>
          </form>
        )}
      </section>
    </>
  );
}