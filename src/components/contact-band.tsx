import { Action } from "./action";
import "./contact-band.css";

export function ContactBand({
  title = "Cuéntanos la necesidad que quieres resolver.",
  text = "La conversación permite evaluar alcance y posibilidades.",
  actionLabel = "Cuéntanos tu necesidad",
}: {
  title?: string;
  text?: string;
  actionLabel?: string;
}) {
  return (
    <aside className="contact-band">
      <div>
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
      <Action variant="secondary">{actionLabel}</Action>
    </aside>
  );
}
