import { siteImage, type ImageName } from "@/lib/images";
import { Action } from "./action";
import { Media } from "./media";
import "./status-page.css";

// Estados · Figma 2142:1281 (404), 2142:1357 (retirado), 2142:1433 (error).
const states = {
  missing: {
    note: "404",
    title: "No encontramos esta página.",
    text: "Es posible que la dirección sea incorrecta o que el contenido ya no esté disponible.",
    image: "estado-404",
    alt: "Ilustración de un poste con señales y un mapa",
    tone: "peach",
  },
  retired: {
    note: "Contenido retirado",
    title: "Este contenido ya no está disponible.",
    text: "No mostramos publicaciones retiradas ni enlaces a detalles despublicados.",
    image: "estado-contenido-retirado",
    alt: "Ilustración de un documento guardado en una caja de archivo",
    tone: "peach",
  },
  error: {
    note: "Error temporal",
    title: "No pudimos mostrar este contenido.",
    text: "Se produjo un problema temporal. Tu consulta no se ha enviado desde esta pantalla. Puedes volver a Inicio o intentarlo más tarde.",
    image: "estado-error-temporal",
    alt: "Ilustración de un enchufe desconectado y una llave de herramientas",
    tone: "orange",
  },
} satisfies Record<
  string,
  {
    note: string;
    title: string;
    text: string;
    image: ImageName;
    alt: string;
    tone: string;
  }
>;

export function StatusPage({ kind }: { kind: keyof typeof states }) {
  const state = states[kind];
  return (
    <main id="contenido" className="container status-page">
      <div className="status-text">
        <p className="status-note">{state.note}</p>
        <h1>{state.title}</h1>
        <p className="status-lead">{state.text}</p>
        <div className="status-actions">
          <Action href="/">Volver a Inicio</Action>
          <Action href="/servicios/" variant="secondary">
            Ver servicios
          </Action>
        </div>
      </div>
      <div className={`status-visual status-visual--${state.tone}`}>
        <Media
          image={siteImage(
            state.image,
            state.alt,
            "(max-width: 699px) 80vw, 480px",
          )}
          priority
        />
      </div>
    </main>
  );
}
