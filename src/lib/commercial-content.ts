// Copy transcribed from the approved Hito 2 masters (Figma 28, 29 and 31).
// Keep editorial keys independent of layout to allow progressive CMS integration.
// Rediseño 2026 (Figma 2114:796, 2142:1509, 2115:868).
export const navigation = [
  { href: "/", label: "Inicio" },
  { href: "/servicios/", label: "Servicios" },
  { href: "/proyectos/", label: "Proyectos" },
  { href: "/nosotros/", label: "Nosotros" },
  { href: "/articulos/", label: "Artículos" },
  { href: "/contacto/", label: "Contacto" },
] as const;
// Escritorio: el logo lleva a Inicio y Contacto va junto al botón principal.
export const headerLinks = navigation.filter(
  (item) => item.href !== "/" && item.href !== "/contacto/",
);
export const footerSiteLinks = navigation.slice(0, 4);

export const shared = {
  cta: "Cuéntanos qué necesitas",
  whatsappCta: "Escríbenos por WhatsApp",
  menuNote: "No necesitas tener definida la solución técnica.",
  description: "Software a medida para resolver necesidades empresariales.",
  scope: [
    ["Entender la necesidad", "Objetivos, usuarios y problemas concretos."],
    ["Definir límites", "Contenido, datos, dependencias y prioridades."],
    ["Acordar camino", "Alcance y propuesta personalizada."],
  ],
  process: [
    ["Escuchamos", "Nos cuentas qué necesitas mejorar y a quién afecta."],
    [
      "Delimitamos",
      "Revisamos información, prioridades, dependencias y riesgos.",
    ],
    [
      "Proponemos",
      "Preparamos una propuesta personalizada, sin precios automáticos.",
    ],
  ],
} as const;

// Inicio · Figma 2114:795 (rediseño 2026).
export const stages = [
  ["Necesidad", "¿Qué necesita funcionar mejor?"],
  ["Criterios", "Recursos, procesos y contexto de uso"],
  ["Posibilidades", "Solución ajustada a tus necesidades"],
] as const;

export const home = {
  title: ["Software a medida", "para las necesidades", "de tu negocio."],
  support:
    "Desarrollamos software a medida para resolver necesidades empresariales. Primero escuchamos; después proponemos.",
  mosaic: {
    web: ["Desarrollo web", "Plataformas y presencia digital", "Sitio corporativo"],
    app: ["Aplicaciones móviles", "Cuando la movilidad aporta valor", "Pedidos"],
  },
  services: {
    title: "Tres servicios para necesidades distintas",
    text: "Cada proyecto parte de una conversación sobre cómo funciona tu operación. Elige por dónde empezar.",
  },
  method: {
    title: "De una conversación a un alcance concreto",
    text: "Antes de hablar de precios, entendemos tu operación. La propuesta económica se prepara de forma personalizada, sin precios automáticos.",
    action: "Empecemos por conversar",
  },
  projects: { title: "Proyectos recientes", action: "Ver todos los proyectos" },
} as const;

// Servicios · Figma 2130:992.
export const servicesPage = {
  title: "Tres tipos de soluciones digitales.",
  intro: "Cada solución la definimos contigo, según lo que tu negocio necesita.",
  when: "Cuándo considerarlo",
  possibilities: "Posibilidades",
  action: "Explorar este servicio",
  closing: {
    before: "¿No sabes cuál te",
    highlight: "corresponde?",
    text: "Puedes describir el problema sin elegir una tecnología.",
  },
} as const;

// Páginas de servicio · Figma 2134:977, 2134:1194, 2134:1400.
export const serviceDetail = {
  heroAction: "Cuéntanos tu necesidad",
  evaluationLabel: "Qué evaluamos",
  situationsTitle: "Situaciones que podemos evaluar",
  situationsNote: "Ejemplos orientativos",
  projectsTitle: "Proyectos de este servicio",
  projectsAction: "Ver todos los proyectos",
  faqTitle: "Dudas antes de comenzar",
  faqIntro: "Si tu pregunta no está aquí, escríbenos y la conversamos.",
  closingText: "La conversación permite evaluar alcance y posibilidades.",
} as const;

export const services = [
  {
    key: "desarrollo-web",
    tone: "deep",
    heroImage: ["servicio-web-encabezado", "Ilustración de una persona construyendo un sitio web con imágenes y secciones"],
    scope: {
      title: "Tu web se diseña para lo que debe lograr",
      text: "Antes de proponer, conversamos sobre quién visita tu web, qué contenido necesitas mostrar y qué esperas que haga cada visitante.",
      action: "Cuéntanos sobre tu web",
      steps: [
        ["Entender a tus visitantes", "Quiénes llegan, qué buscan y qué quieres que hagan."],
        ["Ordenar el contenido", "Secciones, textos, imágenes y quién los actualizará."],
        ["Proponer tu sitio", "Funciones, alcance y una propuesta a tu medida."],
      ],
    },
    card: "Sitios corporativos y plataformas digitales.",
    name: "Desarrollo web",
    slug: "desarrollo-web",
    number: "01",
    short: "Presencia digital, plataformas e interacción con clientes.",
    when: "Necesitas informar, captar solicitudes o desarrollar una plataforma accesible desde el navegador.",
    possibilities:
      "Web corporativa, sitio administrable o plataforma web; según el caso.",
    intro: "Sitios y plataformas que funcionan en el navegador.",
    evaluation: "Presencia digital y relación con usuarios",
    summary:
      "Desde un sitio corporativo hasta herramientas web, el tipo de solución depende de lo que deba hacer.",
    examples: [
      [
        "Sitios corporativos",
        "Presentar servicios, contenidos y canales de contacto.",
      ],
      [
        "Webs administrables",
        "Mantener información actualizable cuando sea necesario.",
      ],
      [
        "Plataformas web",
        "Habilitar operaciones y funciones con alcance propio.",
      ],
    ],
    questions: [
      [
        "¿Se incluye un CMS?",
        "Se evalúa según las personas que actualizarán contenido y los permisos necesarios.",
      ],
      [
        "¿Qué ocurre después de entregar?",
        "El soporte y mantenimiento se pueden evaluar como servicios adicionales.",
      ],
    ],
  },
  {
    key: "sistemas-empresariales",
    tone: "orange",
    heroImage: ["servicio-sistemas-encabezado", "Ilustración de un sistema con tablas, inventario y lista de tareas"],
    scope: {
      title: "Primero entendemos cómo trabaja tu equipo",
      text: "Revisamos contigo cómo circula hoy la información para proponer solo lo que de verdad simplifica tu operación.",
      action: "Cuéntanos cómo trabajan",
      steps: [
        ["Conocer tu operación", "Quién registra qué, dónde y con qué herramientas."],
        ["Priorizar", "Qué conviene ordenar primero y qué puede esperar."],
        ["Proponer por etapas", "Un alcance claro, empezando por lo esencial."],
      ],
    },
    card: "Herramientas adaptadas a procesos y datos.",
    name: "Sistemas empresariales personalizados",
    slug: "sistemas-empresariales-personalizados",
    number: "02",
    short:
      "Organizar información y procesos que requieren una solución propia.",
    when: "Tienes información dispersa o procesos que requieren organizarse mejor.",
    possibilities:
      "Herramientas internas, registro de operaciones o flujos adaptados.",
    intro: "Herramientas adaptadas a tus procesos e información.",
    evaluation: "Operaciones, datos y continuidad",
    summary:
      "Cuando una operación necesita organizar información, controles o tareas, primero entendemos cómo funciona hoy.",
    examples: [
      [
        "Información dispersa",
        "Reunir y consultar datos con responsabilidades claras.",
      ],
      [
        "Procesos manuales",
        "Evaluar qué pasos conviene simplificar sin automatizar por inercia.",
      ],
      [
        "Herramientas conectadas",
        "Revisar integración, permisos, mantenimiento y alcance.",
      ],
    ],
    questions: [
      [
        "¿Se integra con otros sistemas?",
        "Depende de los accesos, datos y capacidades de cada herramienta.",
      ],
      [
        "¿Se cambia todo el proceso?",
        "Se priorizan necesidades y límites antes de decidir etapas.",
      ],
    ],
  },
  {
    key: "aplicaciones-moviles",
    tone: "navy",
    heroImage: ["servicio-apps-encabezado", "Ilustración de una mano con un celular que muestra una aplicación de pedidos y entregas"],
    scope: {
      title: "Vemos contigo si una app es lo que necesitas",
      text: "Te ayudamos a decidir entre una app y una web adaptable según quién la usará, dónde y con qué frecuencia.",
      action: "Cuéntanos tu idea",
      steps: [
        ["Conocer a quien la usará", "Su rutina, su dispositivo y dónde trabaja."],
        ["Definir funciones", "Acceso, sincronización y qué debe funcionar sin conexión."],
        ["Elegir el camino", "App, web adaptable o ambas, con su propuesta."],
      ],
    },
    card: "Cuando la movilidad aporta valor.",
    name: "Aplicaciones móviles",
    slug: "aplicaciones-moviles",
    number: "03",
    short:
      "Experiencias orientadas a personas que necesitan trabajar en movilidad.",
    when: "Las personas necesitan funciones frecuentes o específicas desde un dispositivo móvil.",
    possibilities:
      "Aplicaciones con alcance, compatibilidad e integración por evaluar.",
    intro: "Aplicaciones móviles cuando la movilidad aporta valor real.",
    evaluation: "Uso móvil e idoneidad",
    summary:
      "Una aplicación móvil puede ser adecuada para uso frecuente, funciones propias del dispositivo o trabajo fuera del escritorio.",
    examples: [
      [
        "Contextos de uso",
        "Definir quién utiliza la app, con qué frecuencia y dónde.",
      ],
      [
        "Funciones necesarias",
        "Evaluar autenticación, sincronización y experiencia.",
      ],
      [
        "Alternativa web",
        "Comparar una app con una experiencia web adaptable.",
      ],
    ],
    questions: [
      [
        "¿Debe publicarse en tiendas?",
        "Distribución y requisitos de tiendas se consideran según la solución elegida.",
      ],
      [
        "¿Una app siempre es mejor que una web?",
        "No. Una solución web puede cubrir la necesidad con menor complejidad.",
      ],
    ],
  },
] as const;

export const about = {
  title: "Poqata desarrolla software a partir de necesidades reales.",
  intro:
    "Somos una marca dedicada al desarrollo de soluciones digitales a medida para empresas. El trabajo comienza entendiendo el problema, no imponiendo una tecnología.",
  principles: [
    [
      "Escucha y contexto",
      "Comprendemos objetivos, personas, información y situaciones de uso.",
    ],
    [
      "Alcance explícito",
      "Acordamos prioridades y dependencias antes de comprometer una solución.",
    ],
    [
      "Continuidad realista",
      "Soporte y mantenimiento se evalúan según el proyecto y su operación.",
    ],
  ],
  approachLabel: "Nuestro enfoque",
  approach: "Claridad sobre el problema, el alcance y la propuesta.",
  approachImageAlt:
    "Ilustración de dos personas conversando sobre un proyecto frente a planos y una laptop",
  principlesTitle: "Cómo trabajamos",
  collaborationTitle: "Colaboración y alcance",
  closing: {
    before: "¿Conversamos sobre lo que",
    highlight: "necesitas?",
    text: "El alcance y presupuesto se determinan para cada caso.",
  },
  collaboration:
    "Los equipos y responsabilidades se organizan según las necesidades de cada encargo. No se presenta una nómina o trayectoria individual sin información pública aprobada.",
} as const;

// Proyectos y Artículos · Figma 2138:1214 y 2139:1135.
export const collections = {
  proyectos: {
    name: "Proyectos",
    title: "Proyectos que podemos mostrar con contexto y autorización.",
    intro:
      "Cada proyecto indica qué se desarrolló, su naturaleza y la evidencia disponible; nunca atribuimos resultados no comprobados.",
    emptyTitle: "Próximamente más proyectos",
    emptyText:
      "Publicamos proyectos cuando cuentan con contexto, evidencia y autorización.",
    closing: {
      before: "¿Tienes una necesidad que quieres",
      highlight: "resolver?",
      text: "El alcance y presupuesto se determinan para cada caso.",
    },
  },
  articulos: {
    name: "Artículos técnicos",
    title: "Ideas y explicaciones para tomar decisiones informadas.",
    intro:
      "Cada artículo explica un problema, sus alternativas y las fuentes pertinentes, con autoría y fecha verificables.",
    featured: "Destacado",
    readAction: "Leer artículo",
    emptyTitle: "Próximamente más artículos",
    emptyText: "Publicamos cuando el contenido está revisado y con fuentes.",
    closing: {
      before: "¿Necesitas orientación para un",
      highlight: "proyecto?",
      text: undefined,
    },
  },
  filterAll: "Todos",
} as const;

// Detalle de proyecto · Figma 2138:1302.
export const projectDetail = {
  visit: "Visitar el sitio",
  context: "Contexto y objetivo",
  developed: "Qué se desarrolló",
  evidence: "Evidencia y límites",
  evidenceStatement: "Solo publicamos resultados que el cliente pueda respaldar.",
  service: "Servicio",
  site: "Sitio",
  otherOne: "Otro proyecto",
  otherMany: "Otros proyectos",
  allProjects: "Ver todos los proyectos",
  closing: {
    before: "¿Buscas una solución con necesidades",
    highlight: "similares?",
    text: "El alcance y presupuesto se determinan para cada caso.",
  },
} as const;

// Detalle de artículo · Figma 2139:1280.
export const articleDetail = {
  reviewed: "Revisado con fuentes",
  sources: "Fuentes y revisión",
  back: "Volver a artículos técnicos",
  relatedLabel: "Servicio relacionado",
  relatedAction: "Explorar servicio",
  others: "Otros artículos",
} as const;

// Etiquetas cortas de los filtros (Figma).
export const serviceShortNames: Record<string, string> = {
  "desarrollo-web": "Desarrollo web",
  "sistemas-empresariales-personalizados": "Sistemas empresariales",
  "aplicaciones-moviles": "Aplicaciones móviles",
};

export const contact = {
  title: "Cuéntanos qué necesitas.",
  whatsappLabel: "Otro canal",
  whatsappTitle: "También puedes escribir por WhatsApp.",
  whatsappText:
    "Abre una conversación desde tu aplicación. Esto no significa que el mensaje haya sido enviado.",
  whatsappAction: "Escribir por WhatsApp",
  afterTitle: "Después de escribir",
  intro:
    "No necesitas una especificación técnica. Describe tu necesidad y elige formulario o WhatsApp.",
  after: [
    "Revisamos la información.",
    "Puede ser necesaria una aclaración.",
    "Se evalúa el alcance.",
    "Si corresponde, se prepara una propuesta.",
  ],
} as const;
