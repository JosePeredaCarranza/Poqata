import { Action } from "./action";
import { TextLink } from "./text-link";
import "./status-page.css";

export function StatusPage({
  kind,
}: {
  kind: "missing" | "retired" | "error";
}) {
  const titles = {
    missing: "No encontramos esta página.",
    retired: "Este contenido ya no está disponible.",
    error: "No pudimos mostrar este contenido.",
  };
  const descriptions = {
    missing:
      "Es posible que la dirección sea incorrecta o que el contenido ya no esté disponible.",
    retired: "Puedes explorar las publicaciones disponibles o volver a Inicio.",
    error:
      "Se produjo un problema temporal. Puedes intentarlo de nuevo más tarde.",
  };
  return (
    <main id="contenido" className="container status-page">
      <p className="label">
        {kind === "missing" ? "404 / ESTADO DEL SITIO" : "ESTADO DEL SITIO"}
      </p>
      <h1>{titles[kind]}</h1>
      <p className="lead">{descriptions[kind]}</p>
      <section className="panel">
        <p>Vuelve a Inicio o explora los servicios.</p>
        <div className="status-actions">
          <Action href="/">Volver a Inicio</Action>
          <TextLink href="/servicios/">Ver Servicios</TextLink>
        </div>
      </section>
    </main>
  );
}
