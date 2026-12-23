import { useState } from "react";
import { useForm } from "react-hook-form";
import { postJson } from "../../Auth/Request";
import { DASHBOARD_REFRESH, useApi } from "../../Hooks/useApi";
import ui from "../../Pages/Group.module.css";

type Observation = {
  _id: string;
  text: string;
  createdAt: string;
  author: { name: string; lastname: string } | null;
};

type Props = { groupId: string; personId: string; canWrite: boolean };

export default function Observations({ groupId, personId, canWrite }: Props) {
  const path = `/groups/${groupId}/people/${personId}/observations`;
  const { data, loading, error, reload } = useApi<Observation[]>(path, {
    refreshEvery: DASHBOARD_REFRESH,
  });
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<{ text: string }>({ defaultValues: { text: "" } });

  const onSubmit = async (form: { text: string }) => {
    setServerError(null);
    try {
      await postJson(path, form);
      reset();
      reload();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "No se pudo guardar");
    }
  };

  return (
    <>
      {canWrite && !error && (
        <section className={ui.card}>
          <h2 className={ui.cardTitle}>Nueva observación</h2>
          <form className={ui.form} onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className={ui.field}>
              <label htmlFor="text">Observación</label>
              <textarea
                id="text"
                rows={4}
                maxLength={1000}
                {...register("text", {
                  validate: (value) => value.trim() !== "" || "Escribí la observación",
                })}
              />
              {errors.text && (
                <p className={ui.fieldError} role="alert">{errors.text.message}</p>
              )}
            </div>
            {serverError && <p className={ui.formError} role="alert">{serverError}</p>}
            <button type="submit" className={`${ui.btn} ${ui.btnPrimary}`} disabled={isSubmitting}>
              {isSubmitting ? "Guardando..." : "Guardar observación"}
            </button>
          </form>
        </section>
      )}

      <section className={ui.card}>
        <h2 className={ui.cardTitle}>Observaciones de cuidado</h2>
        {loading && <p className={ui.muted}>Cargando...</p>}
        {error && <p className={ui.formError} role="alert">{error}</p>}
        {data?.length === 0 && <p className={ui.muted}>Todavía no hay observaciones.</p>}
        <ul className={ui.list}>
          {data?.map((o) => (
            <li key={o._id} className={ui.item}>
              <div className={ui.rowText}>
                <strong>{o.text}</strong>
                <span>
                  {o.author ? `${o.author.name} ${o.author.lastname}` : "Autor no disponible"}
                  {" · "}
                  {new Date(o.createdAt).toLocaleString("es-AR")}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}