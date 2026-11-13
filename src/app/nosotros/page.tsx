import { ContactBand, PageHero, Steps } from "@/components/commercial";
import { about } from "@/lib/commercial-content";
import { pageMetadata } from "@/lib/site";
import { publishedPage } from "@/lib/published-content";

export const metadata = pageMetadata("Nosotros", about.intro, "/nosotros/");
export default function AboutPage() {
  return (
    <main id="contenido" className="container about-page">
      <PageHero
        name="Nosotros"
        label="NOSOTROS"
        title={about.title}
        intro={publishedPage("nosotros", about.intro)}
      />
      <section className="approach">
        <p className="label">NUESTRO ENFOQUE</p>
        <h2>
          Claridad sobre el problema,
          <br />
          el alcance y la propuesta.
        </h2>
      </section>
      <section className="about-principles">
        <p className="label">CÓMO TRABAJAMOS</p>
        <Steps cards items={about.principles} />
      </section>
      <section className="collaboration">
        <p className="label">COLABORACIÓN Y ALCANCE</p>
        <p>{about.collaboration}</p>
      </section>
      <ContactBand
        title="Conversemos sobre lo que necesitas."
        text="El alcance y presupuesto se determinan para cada caso."
      />
    </main>
  );
}
