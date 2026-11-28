export type Inquiry = {
  name: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  need: string;
  consent: boolean;
};
export type InquiryErrors = Partial<
  Record<"name" | "contact" | "email" | "phone" | "need" | "consent", string>
>;
export type DeliveryReceipt = { delivered: true; receiptId?: string };

// Entrega pendiente (Cloudflare + Resend). Mientras sea false, el formulario lo
// indica y el envío termina en el estado de error, sin simular éxito.
export const deliveryEnabled = false;

// Reemplazar solo este adaptador cuando exista el servicio de entrega. Debe
// resolver únicamente cuando el servicio acepte la consulta.
export async function deliverInquiry(
  _inquiry: Inquiry,
): Promise<DeliveryReceipt> {
  throw new Error("delivery-unavailable");
}

export function validateInquiry(value: Inquiry): InquiryErrors {
  const errors: InquiryErrors = {};
  if (!value.name.trim()) errors.name = "Escribe tu nombre.";
  if (!value.email.trim() && !value.phone.trim())
    errors.contact = "Completa al menos uno: correo electrónico o teléfono.";
  if (
    value.email.trim() &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email.trim())
  )
    errors.email = "Introduce un correo electrónico válido.";
  const phoneDigits = value.phone.replace(/\D/g, "").length;
  if (
    value.phone.trim() &&
    (!/^[+()\d\s.-]{6,25}$/.test(value.phone.trim()) ||
      phoneDigits < 6 ||
      phoneDigits > 15)
  )
    errors.phone = "Introduce un teléfono válido, con entre 6 y 15 dígitos.";
  if (!value.need.trim())
    errors.need = "Describe la necesidad que quieres resolver.";
  if (!value.consent)
    errors.consent = "Marca la casilla para que podamos responderte.";
  return errors;
}

// Resumen del aviso de validación (Figma 11.4 B), armado con lo que falta.
export function validationSummary(errors: InquiryErrors) {
  const parts = [
    errors.name && "escribe tu nombre",
    (errors.contact || errors.email || errors.phone) &&
      (errors.contact ? "facilita un correo o teléfono" : "revisa el medio de contacto"),
    errors.need && "describe tu necesidad",
    errors.consent && "acepta la Política de privacidad",
  ].filter(Boolean) as string[];
  if (!parts.length) return "";
  const text =
    parts.length === 1
      ? parts[0]
      : `${parts.slice(0, -1).join(", ")} y ${parts[parts.length - 1]}`;
  return `${text[0].toUpperCase()}${text.slice(1)}. Los datos que escribiste se mantienen.`;
}
