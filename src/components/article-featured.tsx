import { collections, services } from "@/lib/commercial-content";
import { siteImage, type ImageName } from "@/lib/images";
import type { TechnicalArticle } from "@/lib/publications";
import { Action } from "./action";
import { Media } from "./media";
import { Tag } from "./tag";
import "./article-featured.css";

const serviceVisual: Record<string, [ImageName, string]> = {
  "desarrollo-web": ["servicio-web-tarjeta", "Ilustración de un sitio web"],
  "sistemas-empresariales-personalizados": [
    "servicio-sistemas-tarjeta",
    "Ilustración de un sistema con datos",
  ],
  "aplicaciones-moviles": [
    "servicio-apps-tarjeta",
    "Ilustración de una aplicación móvil",
  ],
};

// Artículo destacado (Figma 2139:1182). Usa la ilustración del servicio
// relacionado: los artículos no tienen imagen propia en Payload.
export function ArticleFeatured({ article }: { article: TechnicalArticle }) {
  const service = services.find(
    (item) => item.slug === article.relatedServiceSlug,
  );
  const visual = serviceVisual[article.relatedServiceSlug];
  const href = `/articulos/${article.slug}/`;
  return (
    <article className="article-featured">
      {visual && (
        <div className="article-featured-visual">
          <Media
            image={siteImage(visual[0], "", "(max-width: 1199px) 90vw, 600px")}
          />
        </div>
      )}
      <div className="article-featured-content">
        <Tag>{collections.articulos.featured}</Tag>
        <h2>{article.title}</h2>
        <p>{article.summary || article.question}</p>
        <p className="article-featured-meta">
          <span>{article.author}</span>
          {service && <span>{service.name}</span>}
        </p>
        <Action href={href} variant="secondary">
          {collections.articulos.readAction}
          <span className="visually-hidden">: {article.title}</span>
        </Action>
      </div>
    </article>
  );
}
