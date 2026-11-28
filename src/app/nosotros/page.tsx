import { ContactBand } from "@/components/contact-band";
import { Media } from "@/components/media";
import { NumberedCards } from "@/components/numbered-cards";
import { PageHero } from "@/components/page-hero";
import { about } from "@/lib/commercial-content";
import { siteImage } from "@/lib/images";
import { publishedPage } from "@/lib/published-content";
import { pageMetadata } from "@/lib/site";
import "./nosotros.css";

export const metadata = pageMetadata("Nosotros", about.intro, "/nosotros/");

// Nosotros · Figma 2138:1100.
export default function AboutPage() {
  const { closing } = about;
  return (
    <main id="contenido" className="about-page">
      <PageHero
        name="Nosotros"
        title={about.title}
        intro={publishedPage("nosotros", about.intro)}
        editorialField="intro"
        split
      />
      <section
        className="container about-approach-wrap"
        aria-labelledby="enfoque"
      >
        <div className="about-approach">
          <div className="about-approach-text">
            <p>{about.approachLabel}</p>
            <h2 id="enfoque">{about.approach}</h2>
          </div>
          <div className="about-approach-visual">
            <Media
              image={siteImage(
                "nosotros-enfoque",
                about.approachImageAlt,
                "(max-width: 699px) 80vw, 380px",
              )}
            />
          </div>
        </div>
      </section>
      <section
        className="container about-principles"
        aria-labelledby="como-trabajamos"
      >
        <h2 id="como-trabajamos">{about.principlesTitle}</h2>
        <NumberedCards items={about.principles} />
      </section>
      <section
        className="container about-collaboration-wrap"
        aria-labelledby="colaboracion"
      >
        <div className="about-collaboration">
          <h2 id="colaboracion" className="t-subtitle">
            {about.collaborationTitle}
          </h2>
          <p>{about.collaboration}</p>
        </div>
      </section>
      <ContactBand
        before={closing.before}
        highlight={closing.highlight}
        text={closing.text}
      />
    </main>
  );
}
