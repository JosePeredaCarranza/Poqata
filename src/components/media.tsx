"use client";

import { useState } from "react";
import "./media.css";

export type MediaSource = {
  src: string;
  alt: string;
  width: number;
  height: number;
  srcSet?: string;
  avifSrcSet?: string;
  sizes?: string;
};

// Imagen con skeleton: el marco muestra un brillo suave hasta que la imagen
// carga. Sin JS la imagen se ve igual; el estado solo detiene la animación.
// Si la imagen falla, queda el marco liso en lugar del ícono roto.
export function Media({
  image,
  className = "",
  priority = false,
  fit = "cover",
}: {
  image: MediaSource;
  className?: string;
  priority?: boolean;
  fit?: "cover" | "contain";
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <span
      className={`media media--${fit} ${className}`}
      data-loaded={loaded || failed || undefined}
      data-failed={failed || undefined}
    >
      <picture>
        {image.avifSrcSet && (
          <source
            type="image/avif"
            srcSet={image.avifSrcSet}
            sizes={image.sizes}
          />
        )}
        <img
          src={image.src}
          srcSet={image.srcSet}
          sizes={image.sizes}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
          // Disuade copiar la imagen: sin arrastre ni menú "Guardar imagen".
          draggable={false}
          onContextMenu={(event) => event.preventDefault()}
          ref={(node) => {
            if (node?.complete && node.naturalWidth) setLoaded(true);
          }}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      </picture>
    </span>
  );
}
