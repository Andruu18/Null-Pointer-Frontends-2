import { useEffect, useState, type RefObject } from "react";
import { Square, Volume2 } from "lucide-react";
import { usePreferences } from "../../Utils/Preferences";
import { getReadableText, isSpeechSupported, speak, stopSpeaking } from "../../Utils/Speech";
import ui from "../../Pages/Group.module.css";

type Props = { contentRef: RefObject<HTMLElement | null> }; 

export default function ReadAloudButton({ contentRef }: Props) {
  const { readAloud } = usePreferences();
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState(false);
  const enabled = readAloud && isSpeechSupported();


  useEffect(() => {
    if (!enabled) return;
    speechSynthesis.getVoices(); 
    return stopSpeaking;
  }, [enabled]);

  if (!enabled) return null;

  const start = () => {
    const lines = contentRef.current ? getReadableText(contentRef.current) : [];
    if (lines.length === 0) return;
    setError(false);
    setSpeaking(true);
    speak(
      lines,
      () => setSpeaking(false),
      () => {
        stopSpeaking();
        setSpeaking(false);
        setError(true);
      },
    );
  };

  const stop = () => {
    stopSpeaking();
    setSpeaking(false);
  };

  return (
    <>
      <div className={ui.actions}>
        <button
          type="button"
          className={`${ui.btn} ${speaking ? ui.btnDanger : ui.btnOutline}`}
          onClick={speaking ? stop : start}
        >
          {speaking ? (
            <Square size={20} aria-hidden="true" />
          ) : (
            <Volume2 size={22} aria-hidden="true" />
          )}
          {speaking ? "Dejar de escuchar" : "Escuchar esta pantalla"}
        </button>
      </div>
      {error && (
        <div className={ui.formError} role="alert">
          No se pudo leer la pantalla. Revisá el volumen y probá de nuevo.
        </div>
      )}
    </>
  );
}