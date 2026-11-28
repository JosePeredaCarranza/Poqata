import type { CSSProperties } from "react";
import { home, stages } from "@/lib/commercial-content";
import { siteImage } from "@/lib/images";
import { whatsappUrl } from "@/lib/site";
import { Action, WhatsAppAction } from "./action";
import { Arrow } from "./arrow";
import { Media } from "./media";
import "./home-hero.css";

// Hero de Inicio · Figma 2114:826 (escritorio), 2121:831 (tablet), 2123:873
// (móvil). El mosaico es decorativo; las etapas se leen en la lista accesible.
export function HomeHero({ support }: { support: string }) {
  const [web, app] = [home.mosaic.web, home.mosaic.app];
  return (
    <section className="home-hero" aria-labelledby="home-title">
      <div className="container home-hero-copy">
        <h1 id="home-title" className="home-hero-title">
          <span className="home-hero-line">
            {home.title[0]}
            <span className="home-hero-pill" aria-hidden="true">
              <Arrow size={44} />
            </span>
          </span>{" "}
          <span className="home-hero-line">{home.title[1]}</span>{" "}
          <span className="home-hero-line">{home.title[2]}</span>
        </h1>
        <p className="home-hero-support" data-editorial-field="hero_support">
          {support}
        </p>
        <div className="home-hero-actions">
          <Action />
          <WhatsAppAction url={whatsappUrl} variant="secondary" />
        </div>
      </div>

      <div className="home-mosaic-frame" aria-hidden="true">
        <div className="home-mosaic">
          <div className="mosaic-tile mosaic-tile--need">
            <Media
              image={siteImage("inicio-mosaico-necesidad", "", "240px")}
              priority
            />
            <StageChip index={0} />
          </div>
          <div className="mosaic-tile mosaic-tile--web">
            <p className="mosaic-label">{web[0]}</p>
            <p className="mosaic-title">{web[1]}</p>
            <div className="mosaic-site">
              <span className="mosaic-site-bar">
                <i />
                <i />
                <i />
              </span>
              <p>{web[2]}</p>
              <span className="mosaic-line" style={{ "--w": 200 } as CSSProperties} />
              <span className="mosaic-line" style={{ "--w": 168 } as CSSProperties} />
              <span className="mosaic-site-image" />
              <span className="mosaic-site-button" />
            </div>
          </div>
          <div className="mosaic-tile mosaic-tile--main">
            <Media
              image={siteImage(
                "inicio-hero-persona-laptop",
                "",
                "(max-width: 699px) 90vw, 360px",
              )}
              priority
            />
            <StageChip index={1} />
          </div>
          <div className="mosaic-tile mosaic-tile--app">
            <p className="mosaic-label">{app[0]}</p>
            <p className="mosaic-title">{app[1]}</p>
            <div className="mosaic-phone">
              <p>{app[2]}</p>
              {[0, 1, 2, 3].map((row) => (
                <span key={row} className="mosaic-row" />
              ))}
            </div>
          </div>
          <div className="mosaic-tile mosaic-tile--options">
            <Media
              image={siteImage("inicio-mosaico-posibilidades", "", "240px")}
              priority
            />
            <StageChip index={2} />
          </div>
        </div>
      </div>

      <div className="container">
        <ol className="home-stages" aria-label="De la necesidad a la solución">
          {stages.map(([name, text], index) => (
            <li key={name}>
              <span className="home-stage-number">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>
                <strong>{name}</strong>
                <span>{text}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function StageChip({ index }: { index: number }) {
  const [name, text] = stages[index];
  return (
    <span className={`stage-chip stage-chip--${index + 1}`}>
      <span className="stage-chip-head">
        <b>{String(index + 1).padStart(2, "0")}</b> {name}
      </span>
      <span className="stage-chip-text">{text}</span>
    </span>
  );
}
