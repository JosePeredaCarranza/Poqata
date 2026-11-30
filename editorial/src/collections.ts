import {
  APIError,
  type Access,
  type CollectionConfig,
  type GlobalConfig,
  type FieldAccess,
  type CollectionBeforeOperationHook,
} from "payload";
import destinations from "../../content/editorial-destinations.json";

const role = (req: { user?: unknown }) =>
  (req.user as { role?: string } | null)?.role;
const authenticated: Access = ({ req }) => Boolean(req.user);
const admin: Access = ({ req }) => role(req) === "admin";
const publisher: Access = ({ req }) =>
  ["admin", "publisher"].includes(role(req) || "");
const publisherField: FieldAccess = ({ req }) =>
  ["admin", "publisher"].includes(role(req) || "");
const published: Access = ({ req }) =>
  req.user ? true : { _status: { equals: "published" } };

const editorialWrite: CollectionBeforeOperationHook<
  "pages" | "articles" | "projects"
> = ({ args, operation, req }) => {
  if (operation === "read" && !req.user && "draft" in args) args.draft = false;
  if (
    (operation === "create" || operation === "update") &&
    role(req) === "editor"
  ) {
    if (args.data?._status === "published")
      throw new APIError(
        "Solo una persona publicadora puede aprobar contenido.",
        403,
      );
    args.draft = true;
    args.data = { ...args.data, _status: "draft" };
  }
  return args;
};
const versions = { drafts: { autosave: { interval: 1000 } }, maxPerDoc: 30 };
const publishingFields = [
  {
    name: "_status",
    type: "select",
    defaultValue: "draft",
    options: ["draft", "published"],
    access: { create: publisherField, update: publisherField },
  },
] satisfies CollectionConfig["fields"];

export const Users: CollectionConfig = {
  slug: "users",
  labels: { singular: "Usuario", plural: "Usuarios" },
  auth: { tokenExpiration: 7200, maxLoginAttempts: 5, lockTime: 600000 },
  admin: { useAsTitle: "name", group: "Administración" },
  access: {
    create: admin,
    read: ({ req }) =>
      role(req) === "admin"
        ? true
        : req.user
          ? { id: { equals: req.user.id } }
          : false,
    update: ({ req }) =>
      role(req) === "admin"
        ? true
        : req.user
          ? { id: { equals: req.user.id } }
          : false,
    delete: admin,
  },
  hooks: {
    beforeChange: [
      async ({ data, operation, req }) => {
        if (
          operation === "create" &&
          (
            await req.payload.count({
              collection: "users",
              overrideAccess: true,
            })
          ).totalDocs === 0
        )
          data.role = "admin";
        return data;
      },
    ],
  },
  fields: [
    { name: "name", label: "Nombre", type: "text", required: true },
    {
      name: "role",
      label: "Rol",
      type: "select",
      required: true,
      defaultValue: "editor",
      admin: { condition: (_data, _sibling, { user }) => Boolean(user) },
      options: [
        { label: "Administrador", value: "admin" },
        { label: "Publicador", value: "publisher" },
        { label: "Editor de borradores", value: "editor" },
      ],
      access: {
        create: ({ req }) => role(req) === "admin",
        update: ({ req }) => role(req) === "admin",
      },
    },
  ],
};

export const Pages: CollectionConfig = {
  slug: "pages",
  labels: {
    singular: "Destino editorial",
    plural: "Textos de las siete páginas",
  },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "fieldKey", "_status", "updatedAt"],
    group: "Sitio comercial",
    description:
      "Campos comerciales delimitados. Rutas, nombres de servicios, navegación y composición permanecen protegidos.",
  },
  versions,
  access: {
    create: () => false,
    read: published,
    update: authenticated,
    delete: () => false,
  },
  hooks: {
    beforeOperation: [editorialWrite],
    beforeValidate: [
      ({ data, originalDoc }) => {
        const key = originalDoc?.key ?? data?.key;
        const destination = destinations.find((item) => item.key === key);
        if (!destination)
          throw new APIError("Destino editorial no admitido.", 400);
        return {
          ...data,
          key: destination.key,
          name: destination.name,
          route: destination.route,
          fieldKey: destination.fieldKey,
        };
      },
    ],
  },
  fields: [
    ...["key", "name", "route", "fieldKey"].map((name) => ({
      name,
      type: "text" as const,
      required: true,
      unique: name === "key",
      admin: { readOnly: true },
      access: { update: () => false },
    })),
    {
      name: "content",
      label: "Texto editable",
      type: "textarea",
      required: true,
      maxLength: 280,
      validate: (value: unknown) =>
        (typeof value === "string" &&
          value.trim().length > 0 &&
          value.length <= 280 &&
          !/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/u.test(value)) ||
        "Escribe entre 1 y 280 caracteres de texto válido.",
    },
    ...publishingFields,
  ],
};

const serviceOptions = destinations
  .filter((item) => item.route.startsWith("/servicios/"))
  .map((item) => ({ label: item.name, value: item.route.split("/")[2] }));

const slugField = {
  name: "slug",
  type: "text",
  required: true,
  unique: true,
  index: true,
  validate: (value: unknown) =>
    (typeof value === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) ||
    "Usa un slug en minúsculas separado por guiones.",
} as const;
const sharedContentFields = [
  { name: "title", label: "Título", type: "text", required: true },
  slugField,
  {
    name: "summary",
    label: "Resumen",
    type: "textarea",
    required: true,
    maxLength: 500,
  },
  {
    name: "approvedForPublication",
    label: "Contenido y derechos revisados para publicación",
    type: "checkbox",
    defaultValue: false,
    access: { update: publisherField, create: publisherField },
  },
] satisfies CollectionConfig["fields"];
const requireApproval: NonNullable<CollectionConfig["hooks"]>["beforeChange"] =
  [
    ({ data }) => {
      if (data._status === "published" && !data.approvedForPublication)
        throw new APIError(
          "Revisa y aprueba el contenido antes de publicarlo.",
          400,
        );
      return data;
    },
  ];
export const Articles: CollectionConfig = {
  slug: "articles",
  labels: { singular: "Artículo", plural: "Artículos" },
  admin: { useAsTitle: "title", group: "Publicaciones" },
  versions,
  access: {
    read: published,
    create: authenticated,
    update: authenticated,
    delete: publisher,
  },
  hooks: { beforeOperation: [editorialWrite], beforeChange: requireApproval },
  fields: [
    ...sharedContentFields,
    { name: "topic", label: "Tema", type: "text", required: true },
    {
      name: "authorName",
      label: "Autoría pública aprobada",
      type: "text",
      required: true,
    },
    {
      name: "publishedAt",
      label: "Fecha de publicación",
      type: "date",
      required: true,
    },
    { name: "body", label: "Contenido", type: "richText", required: true },
    {
      name: "sources",
      label: "Fuentes",
      type: "array",
      fields: [
        { name: "title", type: "text", required: true },
        {
          name: "url",
          type: "text",
          required: true,
          validate: (v: unknown) =>
            (typeof v === "string" && /^https:\/\//.test(v)) ||
            "Usa una referencia HTTPS.",
        },
      ],
    },
    {
      name: "relatedServiceSlug",
      label: "Servicio relacionado",
      type: "select",
      options: serviceOptions,
    },
    ...publishingFields,
  ],
};
export const Projects: CollectionConfig = {
  slug: "projects",
  labels: { singular: "Proyecto", plural: "Proyectos" },
  admin: { useAsTitle: "title", group: "Publicaciones" },
  versions,
  access: {
    read: published,
    create: authenticated,
    update: authenticated,
    delete: publisher,
  },
  hooks: { beforeOperation: [editorialWrite], beforeChange: requireApproval },
  fields: [
    ...sharedContentFields,
    {
      name: "nature",
      label: "Naturaleza real",
      type: "select",
      required: true,
      options: ["Cliente", "Propio", "Demostración"],
    },
    {
      name: "image",
      label: "Imagen autorizada",
      type: "upload",
      relationTo: "media",
      required: true,
    },
    {
      name: "context",
      label: "Contexto y objetivo",
      type: "textarea",
      required: true,
    },
    {
      name: "developed",
      label: "Qué se desarrolló",
      type: "richText",
      required: true,
    },
    {
      name: "evidence",
      label: "Resultados",
      type: "textarea",
      // Opcional: si está vacío, la sección "Resultados" no se muestra.
    },
    // Rediseño 2026: etiquetas, filtros y "Proyectos de este servicio".
    // Todos opcionales para no invalidar proyectos existentes.
    {
      name: "relatedServiceSlug",
      label: "Servicio relacionado",
      type: "select",
      options: serviceOptions,
      admin: {
        description:
          "Etiqueta, filtro de /proyectos y sección en la página del servicio.",
      },
    },
    {
      name: "industry",
      label: "Industria",
      type: "text",
      maxLength: 60,
      admin: { description: "Etiqueta corta, por ejemplo: Automotriz." },
    },
    {
      name: "siteUrl",
      label: "Sitio publicado (enlace)",
      type: "text",
      validate: (value: unknown) =>
        !value ||
        (typeof value === "string" && /^https:\/\/[^\s]+$/.test(value)) ||
        "Usa un enlace HTTPS completo.",
    },
    {
      name: "facts",
      label: "Ficha del proyecto",
      type: "array",
      maxRows: 8,
      admin: { description: "Datos breves: Cliente, Rubro, Ciudad, Marcas…" },
      fields: [
        {
          name: "label",
          label: "Dato",
          type: "text",
          required: true,
          maxLength: 40,
        },
        {
          name: "value",
          label: "Valor",
          type: "text",
          required: true,
          maxLength: 80,
        },
      ],
    },
    {
      name: "mobileImage",
      label: "Captura móvil autorizada",
      type: "upload",
      relationTo: "media",
    },
    {
      name: "developedTitle",
      label: "Título de “Qué se desarrolló”",
      type: "text",
      maxLength: 120,
    },
    {
      name: "features",
      label: "Funciones destacadas",
      type: "array",
      maxRows: 9,
      fields: [
        {
          name: "text",
          label: "Función",
          type: "text",
          required: true,
          maxLength: 60,
        },
      ],
    },
    ...publishingFields,
  ],
};

// Datos del titular para el pie, el Libro de Reclamaciones y la Política de
// privacidad. Lectura pública; solo publicadores y administradores editan.
export const LegalInfo: GlobalConfig = {
  slug: "legal-info",
  label: "Datos legales del titular",
  admin: { group: "Sitio comercial" },
  access: { read: () => true, update: publisher },
  fields: [
    {
      name: "businessName",
      label: "Razón social",
      type: "text",
      maxLength: 160,
    },
    {
      name: "ruc",
      label: "RUC",
      type: "text",
      validate: (value: unknown) =>
        !value ||
        (typeof value === "string" && /^\d{11}$/.test(value)) ||
        "El RUC tiene 11 dígitos.",
    },
    {
      name: "fiscalAddress",
      label: "Domicilio fiscal",
      type: "text",
      maxLength: 240,
    },
    { name: "privacyEmail", label: "Correo de privacidad", type: "email" },
    {
      name: "dataBankRegistration",
      label: "Banco de datos inscrito ante la ANPD",
      type: "text",
      maxLength: 160,
    },
  ],
};
export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Imagen", plural: "Imágenes" },
  admin: { useAsTitle: "title", group: "Medios" },
  versions: { maxPerDoc: 20 },
  access: {
    create: authenticated,
    update: authenticated,
    delete: publisher,
    read: ({ req }) => (req.user ? true : { approved: { equals: true } }),
  },
  upload: {
    mimeTypes: ["image/png", "image/jpeg", "image/webp"],
    skipSafeFetch: true,
  },
  hooks: {
    beforeChange: [
      ({ data, req }) =>
        role(req) === "editor" ? { ...data, approved: false } : data,
    ],
  },
  fields: [
    { name: "title", label: "Nombre interno", type: "text", required: true },
    { name: "alt", label: "Texto alternativo", type: "text", required: true },
    {
      name: "rights",
      label: "Permisos y procedencia",
      type: "textarea",
      required: true,
    },
    {
      name: "approved",
      label: "Imagen aprobada para la web pública",
      type: "checkbox",
      defaultValue: false,
      access: { create: publisherField, update: publisherField },
    },
  ],
};
