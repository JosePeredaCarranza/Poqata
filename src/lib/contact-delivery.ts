export type Inquiry = {
  name: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  need: string;
};
export type DeliveryReceipt = { delivered: true; receiptId: string };

// Replace only this adapter when an operational recipient and delivery service exist.
// It must resolve only after the delivery service acknowledges actual delivery.
export async function deliverInquiry(
  _inquiry: Inquiry,
): Promise<DeliveryReceipt> {
  throw new Error(
    "El envío del formulario aún no está disponible. Tu consulta no se ha enviado. Conservamos el texto en esta pantalla para que puedas copiarlo.",
  );
}

export function validateInquiry(
  value: Inquiry,
): Partial<Record<keyof Inquiry, string>> {
  const errors: Partial<Record<keyof Inquiry, string>> = {};
  if (!value.name.trim()) errors.name = "Escribe tu nombre.";
  if (!value.email.trim() && !value.phone.trim())
    errors.email = "Completa al menos un medio de contacto: correo o teléfono.";
  if (
    value.email.trim() &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email.trim())
  )
    errors.email = "Introduce un correo electrónico válido.";
  const phoneDigits = value.phone.replace(/\D/g, "").length;
  if (value.phone.trim() && (!/^[+()\d\s.-]{6,25}$/.test(value.phone.trim()) || phoneDigits < 6 || phoneDigits > 15))
    errors.phone =
      "Introduce un teléfono válido, con entre seis y quince dígitos.";
  if (!value.need.trim())
    errors.need = "Describe la necesidad que quieres resolver.";
  return errors;
}
