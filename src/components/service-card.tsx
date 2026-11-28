import Link from "next/link";
import { Arrow } from "./arrow";
import { Media, type MediaSource } from "./media";
import "./service-card.css";

// R / Tarjeta servicio · Figma 2115:772. Toda la tarjeta es el enlace.
export function ServiceCard({
  href,
  title,
  description,
  image,
  tone = "navy",
  headingLevel = "h3",
}: {
  href: string;
  title: string;
  description: string;
  image?: MediaSource;
  tone?: "navy" | "orange";
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  return (
    <Link href={href} className={`service-card service-card--${tone}`}>
      <span className="service-card-top">
        <Heading className="service-card-title">{title}</Heading>
        <span className="service-card-arrow" aria-hidden="true">
          <Arrow size={22} />
        </span>
      </span>
      <span className="service-card-text">{description}</span>
      <span className="service-card-visual">
        {image && <Media image={image} fit="contain" />}
      </span>
    </Link>
  );
}
