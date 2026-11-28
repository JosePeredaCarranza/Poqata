import { Action } from "./action";
import { basePath } from "@/lib/site";
import "./home-hero.css";

const stages = [
  { name: "NECESIDAD", text: "¿Qué necesita funcionar mejor?" },
  { name: "CRITERIOS", text: "Recursos, procesos y contexto de uso" },
  { name: "POSIBILIDADES", text: "Solución ajustada a tus necesidades" },
] as const;

export function HomeHero({ support }: { support: string }) {
  return (
    <section className="home-hero" aria-labelledby="home-title">
      <div className="home-hero-visual" aria-hidden="true">
        <img
          src={`${basePath}/images/home-hero/journey-background.png`}
          alt=""
          width="1672"
          height="941"
          fetchPriority="high"
        />
      </div>
      <div className="home-hero-inner">
        <div className="home-hero-copy">
          <h1 id="home-title">
            Software para
            <br />
            las necesidades
            <br />
            de tu negocio.
          </h1>
          <p className="home-hero-support" data-editorial-field="hero_support">
            {support}
          </p>
          <Action
            icon={
              <span className="home-hero-contact-icon" aria-hidden="true" />
            }
          />
        </div>
        <ol
          className="home-hero-stages"
          aria-label="De la necesidad a una solución"
        >
          {stages.map((stage, index) => (
            <li
              className={`home-hero-stage home-hero-stage--${index + 1}`}
              key={stage.name}
            >
              <h2>
                {String(index + 1).padStart(2, "0")} | {stage.name}
              </h2>
              <p>{stage.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
