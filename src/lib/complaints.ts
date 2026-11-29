// Libro de Reclamaciones virtual (Ley 29571; D.S. 011-2011-PCM, mod. D.S.
// 101-2022-PCM). El registro real (correlativo, copia por correo y
// conservación de 2 años) necesita el servicio de Cloudflare + Resend.
// Mientras registrationEnabled sea false, el envío termina en error y la
// página lo indica: nunca se simula una hoja registrada.
export const registrationEnabled = false;

export type Complaint = {
  fullName: string;
  documentType: "DNI" | "CE" | "Pasaporte" | "RUC";
  documentNumber: string;
  address: string;
  email: string;
  phone: string;
  minor: boolean;
  guardianName: string;
  guardianDocument: string;
  goodType: "Servicio" | "Producto";
  amount: string;
  orderNumber: string;
  goodDescription: string;
  kind: "Reclamo" | "Queja";
  detail: string;
  request: string;
  consent: boolean;
};

export type ComplaintErrors = Partial<Record<keyof Complaint, string>>;

export type ComplaintReceipt = {
  number: string;
  registeredAt: string;
  respondBy: string;
  copySentTo: string;
};

export async function registerComplaint(
  _complaint: Complaint,
): Promise<ComplaintReceipt> {
  throw new Error("registration-unavailable");
}

const required = "Completa este campo.";

export function validateComplaint(value: Complaint): ComplaintErrors {
  const errors: ComplaintErrors = {};
  if (!value.fullName.trim()) errors.fullName = "Escribe tus nombres y apellidos.";
  const digits = value.documentNumber.replace(/\D/g, "");
  if (!value.documentNumber.trim()) errors.documentNumber = required;
  else if (value.documentType === "DNI" && digits.length !== 8)
    errors.documentNumber = "El DNI tiene 8 dígitos.";
  else if (value.documentType === "RUC" && digits.length !== 11)
    errors.documentNumber = "El RUC tiene 11 dígitos.";
  if (!value.address.trim()) errors.address = "Escribe tu domicilio.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email.trim()))
    errors.email = "Introduce un correo válido; ahí enviaremos la copia.";
  const phone = value.phone.replace(/\D/g, "").length;
  if (phone < 6 || phone > 15)
    errors.phone = "Introduce un teléfono válido, con entre 6 y 15 dígitos.";
  if (value.minor && !value.guardianName.trim()) errors.guardianName = required;
  if (value.minor && !value.guardianDocument.trim())
    errors.guardianDocument = required;
  if (value.amount.trim() && !/^\d+([.,]\d{1,2})?$/.test(value.amount.trim()))
    errors.amount = "Escribe solo el monto, por ejemplo 150.00.";
  if (!value.goodDescription.trim())
    errors.goodDescription = "Describe lo que contrataste.";
  if (!value.detail.trim()) errors.detail = "Cuéntanos qué pasó.";
  if (!value.request.trim()) errors.request = "Indica qué solución esperas.";
  if (!value.consent)
    errors.consent = "Marca la casilla para que podamos atender tu hoja.";
  return errors;
}
