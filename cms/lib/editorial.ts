const MAX_TEXT_LENGTH = 280;

export const EDITABLE_PAGES = [
  { key: "inicio", name: "Inicio", description: "Titular de apoyo, explicación de oferta y cierre comercial.", field: { key: "hero_support", label: "Texto comercial", initialContent: "Desarrollamos software a medida para resolver necesidades empresariales.", maxLength: MAX_TEXT_LENGTH } },
  { key: "servicios", name: "Servicios", description: "Explicaciones de categorías y orientación.", field: { key: "overview", label: "Introducción comercial", initialContent: "", maxLength: MAX_TEXT_LENGTH } },
  { key: "desarrollo-web", name: "Desarrollo web", description: "Introducción, necesidades, ejemplos, alcance y preguntas frecuentes.", field: { key: "intro", label: "Introducción comercial", initialContent: "", maxLength: MAX_TEXT_LENGTH } },
  { key: "sistemas-empresariales", name: "Sistemas empresariales personalizados", description: "Introducción, procesos, posibilidades, alcance y preguntas frecuentes.", field: { key: "intro", label: "Introducción comercial", initialContent: "", maxLength: MAX_TEXT_LENGTH } },
  { key: "aplicaciones-moviles", name: "Aplicaciones móviles", description: "Introducción, usos móviles, alternativas, alcance y preguntas frecuentes.", field: { key: "intro", label: "Introducción comercial", initialContent: "", maxLength: MAX_TEXT_LENGTH } },
  { key: "nosotros", name: "Nosotros", description: "Criterios y presentación de la marca.", field: { key: "intro", label: "Texto de presentación", initialContent: "", maxLength: MAX_TEXT_LENGTH } },
  { key: "contacto", name: "Contacto", description: "Texto de introducción y siguientes pasos.", field: { key: "intro", label: "Texto de introducción", initialContent: "", maxLength: MAX_TEXT_LENGTH } },
] as const;

export type EditablePage = (typeof EDITABLE_PAGES)[number];
export const HOME_FIELD = { pageKey: "inicio", fieldKey: "hero_support" } as const;

export function getPage(pageKey: string): EditablePage | undefined {
  return EDITABLE_PAGES.find((page) => page.key === pageKey);
}

export function getField(pageKey: string, fieldKey: string): EditablePage | undefined {
  const page = getPage(pageKey);
  return page?.field.key === fieldKey ? page : undefined;
}

export type Draft = {
  pageKey: string;
  fieldKey: string;
  content: string;
  version: number;
  updatedAt: string | null;
};

export function validateDraftInput(input: unknown):
  | { ok: true; pageKey: string; fieldKey: string; content: string; expectedVersion: number }
  | { ok: false; message: string } {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, message: "La solicitud debe contener un borrador válido." };
  }
  const value = input as Record<string, unknown>;
  if (typeof value.pageKey !== "string" || typeof value.fieldKey !== "string" || !getField(value.pageKey, value.fieldKey)) {
    return { ok: false, message: "Página o campo no admitido." };
  }
  if (typeof value.content !== "string") {
    return { ok: false, message: "El texto comercial debe ser una cadena." };
  }
  const content = value.content;
  const page = getField(value.pageKey, value.fieldKey)!;
  if (!content.trim() || content.length > page.field.maxLength || /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/u.test(content)) {
    return { ok: false, message: "Escribe entre 1 y 280 caracteres de texto válido." };
  }
  if (!Number.isSafeInteger(value.expectedVersion) || (value.expectedVersion as number) < 0) {
    return { ok: false, message: "La versión del borrador no es válida." };
  }
  return { ok: true, pageKey: value.pageKey, fieldKey: value.fieldKey, content, expectedVersion: value.expectedVersion as number };
}
