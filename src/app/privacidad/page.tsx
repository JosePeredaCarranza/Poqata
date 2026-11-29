import Link from "next/link";
import { CookieSettingsButton } from "@/components/cookie-settings-button";
import {
  LegalChip,
  LegalDocument,
  LegalFacts,
  LegalList,
  LegalNote,
  LegalSection,
  LegalTable,
} from "@/components/legal-document";
import { legalInfo } from "@/lib/published-content";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(
  "Política de privacidad",
  "Qué datos recogemos en el sitio de Poqata, para qué los usamos y cómo ejercer tus derechos.",
  "/privacidad/",
);

const sections = [
  { id: "responsable", title: "Quién es responsable de tus datos" },
  { id: "datos", title: "Qué datos recogemos" },
  { id: "finalidades", title: "Para qué los usamos" },
  { id: "conservacion", title: "Cuánto tiempo los guardamos" },
  { id: "destinatarios", title: "Con quién los compartimos" },
  { id: "derechos", title: "Tus derechos" },
  { id: "cookies", title: "Cookies" },
  { id: "seguridad", title: "Cómo protegemos tus datos" },
  { id: "cambios", title: "Cambios en esta política" },
];

const rights = [
  ["Acceso", "Saber qué datos tenemos sobre ti y cómo los usamos."],
  ["Rectificación", "Corregir datos inexactos o incompletos."],
  [
    "Cancelación",
    "Pedir que eliminemos tus datos cuando ya no sean necesarios.",
  ],
  ["Oposición", "Oponerte a que usemos tus datos para un fin concreto."],
  ["Portabilidad", "Recibir tus datos en un formato de uso común."],
  ["Revocación", "Retirar tu consentimiento cuando quieras."],
] as const;

// Política de privacidad · Figma 2172:1287 (Ley N.° 29733 y D.S. N.° 016-2024-JUS).
export default function PrivacyPage() {
  const legal = legalInfo();
  return (
    <LegalDocument
      name="Política de privacidad"
      intro="Qué datos recogemos en este sitio, para qué los usamos y cómo puedes ejercer tus derechos sobre ellos."
      chips={[
        "Actualizada el 28/11/2026",
        "Ley N.° 29733 y D.S. N.° 016-2024-JUS",
      ]}
      sections={sections}
    >
      <LegalSection id="responsable" number={1} title={sections[0].title}>
        <p>
          Poqata es responsable del tratamiento de los datos personales que
          recibimos a través de este sitio web.
        </p>
        <LegalFacts
          rows={[
            ["Razón social", legal.businessName],
            ["RUC", legal.ruc],
            ["Domicilio", legal.fiscalAddress],
            [
              "Correo de privacidad",
              legal.privacyEmail && (
                <a href={`mailto:${legal.privacyEmail}`}>
                  {legal.privacyEmail}
                </a>
              ),
            ],
            [
              "Banco de datos inscrito ante la ANPD",
              legal.dataBankRegistration,
            ],
          ]}
        />
      </LegalSection>

      <LegalSection id="datos" number={2} title={sections[1].title}>
        <LegalList
          items={[
            [
              "Formulario de contacto:",
              "tu nombre, correo o teléfono, empresa (opcional), el servicio que te interesa y el mensaje que escribes.",
            ],
            [
              "Libro de Reclamaciones:",
              "nombre, documento de identidad, domicilio, correo, teléfono y el detalle de tu reclamo o queja. Si eres menor de edad, también los datos de tu padre, madre o apoderado.",
            ],
            [
              "Navegación:",
              "páginas visitadas, tipo de dispositivo y ubicación aproximada, mediante Google Analytics y solo si aceptas las cookies analíticas.",
            ],
          ]}
        />
        <p>No pedimos datos sensibles ni datos bancarios a través del sitio.</p>
      </LegalSection>

      <LegalSection id="finalidades" number={3} title={sections[2].title}>
        <LegalTable
          caption="Finalidades, datos y base legal"
          headers={["Finalidad", "Datos", "Base"]}
          columns="300px 170px 1fr"
          rows={[
            [
              "Responder tu consulta y, si corresponde, preparar una propuesta",
              "Formulario de contacto",
              <LegalChip key="c1" tone="accent">
                Consentimiento
              </LegalChip>,
            ],
            [
              "Atender tu reclamo o queja dentro del plazo legal",
              "Libro de Reclamaciones",
              <LegalChip key="c2" tone="neutral">
                Obligación legal
              </LegalChip>,
            ],
            [
              "Entender cómo se usa el sitio para mejorarlo",
              "Navegación",
              <LegalChip key="c3" tone="accent">
                Consentimiento
              </LegalChip>,
            ],
          ]}
        />
        <p>
          No vendemos tus datos ni los usamos para enviarte publicidad sin tu
          permiso.
        </p>
      </LegalSection>

      <LegalSection id="conservacion" number={4} title={sections[3].title}>
        <LegalFacts
          rows={[
            [
              "Consultas",
              "Hasta 12 meses después del último contacto. Si contratas un servicio, mientras dure la relación.",
            ],
            [
              "Hojas de reclamación",
              "2 años desde su registro, como exige el Reglamento del Libro de Reclamaciones",
            ],
            [
              "Datos de navegación",
              "14 meses, el máximo que permite Google Analytics",
            ],
          ]}
        />
        <p>Pasado ese plazo los eliminamos o los anonimizamos.</p>
      </LegalSection>

      <LegalSection id="destinatarios" number={5} title={sections[4].title}>
        <p>
          Solo con los proveedores que necesitamos para que el sitio funcione,
          con contrato y medidas de seguridad:
        </p>
        <LegalList
          items={[
            [
              "Cloudflare:",
              "alojamiento del sitio y recepción de formularios.",
            ],
            [
              "Google:",
              "medición de visitas con Google Analytics, solo si lo aceptas.",
            ],
          ]}
        />
        <p>
          Estos proveedores pueden guardar datos fuera del Perú, por ejemplo en
          Estados Unidos. En esos casos aplicamos las garantías que exige la ley
          para la transferencia internacional. Solo entregamos datos a una
          autoridad cuando la ley lo exige.
        </p>
      </LegalSection>

      <LegalSection id="derechos" number={6} title={sections[5].title}>
        <ul className="legal-rights">
          {rights.map(([name, text]) => (
            <li key={name}>
              <strong>{name}</strong>
              <span>{text}</span>
            </li>
          ))}
        </ul>
        <p>
          Para ejercerlos, escríbenos al correo de privacidad con tu nombre, el
          derecho que quieres ejercer y una copia de tu documento de identidad.
          Te responderemos dentro de los plazos que fija la ley.
        </p>
        <LegalNote>
          Si no estás conforme con nuestra respuesta, puedes presentar una
          reclamación ante la Autoridad Nacional de Protección de Datos
          Personales del Ministerio de Justicia y Derechos Humanos.
        </LegalNote>
      </LegalSection>

      <LegalSection id="cookies" number={7} title={sections[6].title}>
        <p>
          Usamos una cookie necesaria para recordar tu elección y, solo si las
          aceptas, cookies de Google Analytics para medir visitas. El detalle
          está en la <Link href="/cookies/">Política de cookies</Link>.
        </p>
        <CookieSettingsButton variant="secondary" />
      </LegalSection>

      <LegalSection id="seguridad" number={8} title={sections[7].title}>
        <p>
          Usamos conexión cifrada (HTTPS), limitamos el acceso a las personas
          que lo necesitan y trabajamos con proveedores que cumplen estándares
          de seguridad reconocidos.
        </p>
      </LegalSection>

      <LegalSection id="cambios" number={9} title={sections[8].title}>
        <p>
          Si cambiamos esta política, publicaremos aquí la nueva versión con su
          fecha de actualización. Si el cambio es importante, lo avisaremos en
          el sitio.
        </p>
      </LegalSection>
    </LegalDocument>
  );
}
