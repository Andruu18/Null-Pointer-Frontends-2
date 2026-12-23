import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { postJson } from '../../Auth/Request';
import { useApi } from '../../Hooks/useApi';
import { pickActiveGroup } from '../../Utils/ActiveGroup';
import { ALERTS_REFRESH, type HelpAlert } from '../../Utils/AlertTypes';
import type { MyGroup } from '../../Utils/GroupTypes';
import './ButtonSOS.css';

interface BotonSOSProps {
    telefono?: string;
}

export function BotonSOS({ telefono = '911' }: BotonSOSProps) {
    const dialogo = useRef<HTMLDialogElement>(null);
    const { data: groups } = useApi<MyGroup[]>('/groups');
    const { data: alerts, reload } = useApi<HelpAlert[]>('/alerts', { refreshEvery: ALERTS_REFRESH });
    const [enviando, setEnviando] = useState(false);
    const [aviso, setAviso] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const grupo = groups ? pickActiveGroup(groups) : null;
    const pendiente = alerts?.find((a) => a.status !== 'RESOLVED' && a.recipients.length > 0);

    const abrir = () => {
        setAviso(null);
        setError(null);
        dialogo.current?.showModal();
    };
    const cerrar = () => dialogo.current?.close();

    const avisar = async () => {
        if (!grupo) {
            setError(`Todavía no estás en un grupo. Llamá al ${telefono}.`);
            return;
        }
        setEnviando(true);
        setError(null);
        try {
            const { contacts } = await postJson<{ contacts: string[] }>('/alerts/sos', {
                groupId: grupo._id,
            });
            setAviso(
                contacts.length > 0
                    ? `Avisamos a: ${contacts.join(', ')}.`
                    : `No tenés contactos elegidos. Llamá al ${telefono}.`,
            );
            reload();
        } catch {
            setError(`No pudimos avisar a tus contactos. Llamá al ${telefono}.`);
        }
        setEnviando(false);
    };

    return (
        <section className="sos">
            <h2>Necesito ayuda · SOS</h2>
            {pendiente ? (
                <p role="status">
                    {pendiente.status === 'ACKNOWLEDGED'
                        ? `${pendiente.acknowledgedBy?.name ?? 'Un contacto'} está yendo.`
                        : 'Pediste ayuda. Todavía nadie respondió.'}{' '}
                    <Link to="/alertas" className="sos__enlace">
                        Ver pedido
                    </Link>
                </p>
            ) : (
                <p>Si te sentís en peligro o necesitás asistencia, presioná este botón.</p>
            )}

            <button type="button" className="sos__boton sos__boton--claro" onClick={abrir}>
                Pedir ayuda
            </button>

            <dialog ref={dialogo} className="sos__dialogo" aria-labelledby="sos-titulo">
                <h3 id="sos-titulo">¿Necesitás ayuda?</h3>
                <p role="status">
                    {aviso ?? 'Podemos avisar a tus contactos de confianza.'}
                </p>
                {error && <p role="alert">{error}</p>}

                {!aviso && (
                    <button
                        type="button"
                        className="sos__boton sos__boton--llamar"
                        disabled={enviando}
                        onClick={avisar}
                    >
                        {enviando ? 'Avisando...' : 'Avisar a mis contactos'}
                    </button>
                )}
                <a className="sos__boton sos__boton--llamar" href={`tel:${telefono}`}>
                    Llamar al {telefono}
                </a>
                <button type="button" className="sos__boton sos__boton--cancelar" onClick={cerrar}>
                    {aviso ? 'Cerrar' : 'Cancelar'}
                </button>
            </dialog>
        </section>
    );
}