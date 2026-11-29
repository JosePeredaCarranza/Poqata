import Link from "next/link";
import { CookieSettingsButton } from "@/components/cookie-settings-button";
import {
  LegalChip,
  LegalDocument,
  LegalList,
  LegalNote,
  LegalSection,
  LegalTable,
} from "@/components/legal-document";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(
  "Política de cookies",
  "Qué cookies usa el sitio de Poqata, para qué sirven y cómo cambiar tu elección.",
  "/cookies/",
);

const sections = [
  { id: "que-son", title: "Qué son las cookies" },
  { id: "cookies-usadas", title: "Cookies que usamos" },
  { id: "eleccion", title: "Cómo funciona tu elección" },
  { id: "cambiar", title: "Cómo cambiar tu elección" },
  { id: "transferencia", title: "Transferencia de datos" },
  { id: "cambios", title: "Cambios en esta política" },
];

// Política de cookies · Figma 2173:1293.
export default function CookiesPage() {
  return (
    <LegalDocument
      name="Política de cookies"
      intro="Qué cookies usa este sitio, para qué sirven y cómo cambiar tu elección en cualquier momento."
      chips={[
        "Actualizada el 28/11/2026",
        "Ley N.° 29733 y D.S. N.° 016-2024-JUS",
      ]}
      sections={sections}
    >
      <LegalSection id="que-son" number={1} title={sections[0].title}>
        <p>
          Son pequeños archivos que un sitio guarda en tu navegador para
          recordar información entre visitas, como tu elección sobre cookies o
          qué páginas viste.
        </p>
      </LegalSection>

      <LegalSection id="cookies-usadas" number={2} title={sections[1].title}>
        <LegalTable
          caption="Cookies del sitio"
          headers={[
            "Cookie",
            "Proveedor",
            "Para qué sirve",
            "Duración",
            "Tipo",
          ]}
          columns="140px 100px 170px 80px 1fr"
          rows={[
            [
              "poqata_consent",
              "Poqata",
              "Recordar si aceptaste o rechazaste las cookies analíticas.",
              "6 meses",
              <LegalChip key="n" tone="neutral">
                Necesaria
              </LegalChip>,
            ],
            [
              "_ga",
              "Google Analytics",
              "Distinguir visitantes sin identificarte por tu nombre.",
              "2 años",
              <LegalChip key="a1" tone="accent">
                Analítica
              </LegalChip>,
            ],
            [
              "_ga_<ID>",
              "Google Analytics",
              "Mantener el estado de tu visita.",
              "2 años",
              <LegalChip key="a2" tone="accent">
                Analítica
              </LegalChip>,
            ],
          ]}
        />
        <p>No usamos cookies de publicidad ni de redes sociales.</p>
      </LegalSection>

      <LegalSection id="eleccion" number={3} title={sections[2].title}>
        <LegalList
          items={[
            [
              "Necesarias:",
              "siempre activas. Sin ellas el sitio no podría recordar tu elección.",
            ],
            [
              "Analíticas:",
              "solo se activan si las aceptas. Si las rechazas, Google Analytics no se carga.",
            ],
          ]}
        />
        <LegalNote>
          Rechazar las cookies analíticas no cambia nada de lo que puedes hacer
          en el sitio.
        </LegalNote>
      </LegalSection>

      <LegalSection id="cambiar" number={4} title={sections[3].title}>
        <p>
          Puedes cambiar o retirar tu consentimiento cuando quieras desde el
          botón de abajo o desde el enlace “Configurar cookies” del pie de
          página.
        </p>
        <CookieSettingsButton variant="primary" />
        <p>
          También puedes borrar o bloquear cookies desde la configuración de tu
          navegador (Chrome, Safari, Firefox o Edge).
        </p>
      </LegalSection>

      <LegalSection id="transferencia" number={5} title={sections[4].title}>
        <p>
          Google puede tratar los datos de Google Analytics en servidores fuera
          del Perú. Más detalles sobre cómo protegemos tus datos en la{" "}
          <Link href="/privacidad/">Política de privacidad</Link>.
        </p>
      </LegalSection>

      <LegalSection id="cambios" number={6} title={sections[5].title}>
        <p>
          Si agregamos o quitamos cookies, actualizaremos esta página y te
          volveremos a pedir tu elección cuando sea necesario.
        </p>
      </LegalSection>
    </LegalDocument>
  );
}
