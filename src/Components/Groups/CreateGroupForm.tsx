import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { Plus } from "lucide-react";
import { postJson } from "../../Auth/Request";
import ui from "../../Pages/Group.module.css";

type Form = { name: string };
type CreatedGroup = { _id: string; name: string };

type Props = {
  onCreated: (group: CreatedGroup) => void;
};

export default function CreateGroupForm({ onCreated }: Props) {
  const inputId = useId();
  const errorId = useId();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Form>();

  const onSubmit = async ({ name }: Form) => {
    setServerError(null);
    try {
      const { group } = await postJson<{ group: CreatedGroup }>("/groups", {
        name: name.trim(),
      });
      reset();
      onCreated(group);
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "No se pudo crear el grupo");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className={ui.form}>
      <div className={ui.field}>
        <label htmlFor={inputId}>Nombre del grupo</label>
        <input
          id={inputId}
          placeholder="Ej: Familia Díaz"
          maxLength={60}
          aria-invalid={errors.name ? "true" : "false"}
          aria-describedby={errors.name ? errorId : undefined}
          {...register("name", {
            required: "El nombre es obligatorio",
            validate: (value) => value.trim().length >= 2 || "Mínimo 2 caracteres",
            maxLength: { value: 60, message: "Máximo 60 caracteres" },
          })}
        />
        {errors.name && (
          <p id={errorId} className={ui.fieldError} role="alert">
            {errors.name.message}
          </p>
        )}
      </div>

      {serverError && (
        <div className={ui.formError} role="alert">
          {serverError}
        </div>
      )}

      <div className={ui.actions}>
        <button type="submit" className={`${ui.btn} ${ui.btnPrimary}`} disabled={isSubmitting}>
          <Plus size={20} aria-hidden="true" />
          {isSubmitting ? "Creando..." : "Crear grupo"}
        </button>
      </div>
    </form>
  );
}