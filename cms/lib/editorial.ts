export const EDITABLE_PAGES = [
  { key: "inicio", name: "Inicio", description: "Titular de apoyo, explicación de oferta y cierre comercial." },
  { key: "servicios", name: "Servicios", description: "Explicaciones de categorías y orientación." },
  { key: "desarrollo-web", name: "Desarrollo web", description: "Introducción, necesidades, ejemplos, alcance y preguntas frecuentes." },
  { key: "sistemas-empresariales", name: "Sistemas empresariales personalizados", description: "Introducción, procesos, posibilidades, alcance y preguntas frecuentes." },
  { key: "aplicaciones-moviles", name: "Aplicaciones móviles", description: "Introducción, usos móviles, alternativas, alcance y preguntas frecuentes." },
  { key: "nosotros", name: "Nosotros", description: "Criterios y presentación de la marca." },
  { key: "contacto", name: "Contacto", description: "Texto de introducción y siguientes pasos." },
] as const;

export const HOME_FIELD = {
  pageKey: "inicio",
  fieldKey: "hero_support",
  initialContent: "Desarrollamos software a medida para resolver necesidades empresariales.",
  maxLength: 280,
} as const;

export type Draft = {
  pageKey: string;
  fieldKey: string;
  content: string;
  version: number;
  updatedAt: string | null;
};

export function validateDraftInput(input: unknown):
  | { ok: true; content: string; expectedVersion: number }
  | { ok: false; message: string } {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, message: "La solicitud debe contener un borrador válido." };
  }
  const value = input as Record<string, unknown>;
  if (value.pageKey !== HOME_FIELD.pageKey || value.fieldKey !== HOME_FIELD.fieldKey) {
    return { ok: false, message: "Página o campo no admitido en este incremento." };
  }
  if (typeof value.content !== "string") {
    return { ok: false, message: "El texto comercial debe ser una cadena." };
  }
  const content = value.content;
  if (!content.trim() || content.length > HOME_FIELD.maxLength || /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/u.test(content)) {
    return { ok: false, message: "Escribe entre 1 y 280 caracteres de texto válido." };
  }
  if (!Number.isSafeInteger(value.expectedVersion) || (value.expectedVersion as number) < 0) {
    return { ok: false, message: "La versión del borrador no es válida." };
  }
  return { ok: true, content, expectedVersion: value.expectedVersion as number };
}
