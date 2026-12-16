import { useRef } from 'react';
import './ButtonSOS.css';

interface BotonSOSProps {
    telefono?: string;
}

export function BotonSOS({ telefono = '911' }: BotonSOSProps) {
    const dialogo = useRef<HTMLDialogElement>(null);
    const cerrar = () => dialogo.current?.close();

    return (
        <section className="sos">
            <h2>Necesito ayuda · SOS</h2>
            <p>Si te sentís en peligro o necesitás asistencia, presioná este botón.</p>

            <button
                type="button"
                className="sos__boton sos__boton--claro"
                onClick={() => dialogo.current?.showModal()}
            >
                Pedir ayuda
            </button>

            <dialog ref={dialogo} className="sos__dialogo" aria-labelledby="sos-titulo">
                <h3 id="sos-titulo">¿Necesitás ayuda?</h3>
                <p>Vas a llamar al {telefono}.</p>
                <a className="sos__boton sos__boton--llamar" href={`tel:${telefono}`} onClick={cerrar}>
                    Llamar
                </a>
                <button type="button" className="sos__boton sos__boton--cancelar" onClick={cerrar}>
                    Cancelar
                </button>
            </dialog>
        </section>
    );
}