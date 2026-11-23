/**
 * SANS Studio — configuración central.
 *
 * Todo el contenido editable de la landing vive en este archivo:
 * textos, servicios, proceso, preguntas frecuentes, contacto e identidad.
 * Los componentes solo leen de acá; para cambiar algo de la página,
 * empezá por este archivo.
 */

/* ------------------------------------------------------------------ */
/* Tipos                                                               */
/* ------------------------------------------------------------------ */

export type IconName = 'code' | 'store' | 'megaphone';

export interface NavItem {
  label: string;
  /** id de la sección destino, sin "#" */
  target: string;
}

export type ServiceId = 'web' | 'ecommerce' | 'publicidad';

export interface Service {
  /** Ancla de la tarjeta: #servicio-<id>. */
  id: ServiceId;
  number: string;
  title: string;
  description: string;
  /** "Qué recibís": 2 o 3 líneas concretas. */
  includes: string[];
  /** "Para quién es". */
  audience: string;
  icon: IconName;
  /** Texto del botón de la tarjeta. */
  cta: string;
  /** Mensaje inicial de WhatsApp de este servicio. */
  whatsappMessage: string;
  /**
   * Precio "desde", opcional. Vacío ('') = no se muestra nada y la tarjeta
   * dice "Presupuesto a medida". Preparado para el futuro; hoy sin uso.
   * Ejemplo: 'Desde $ 250.000'
   */
  priceFrom: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  /** Qué hacemos en este paso. */
  weDo: string;
  /** Qué necesitamos de vos. Sin plazos por paso. */
  youDo: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export type PillarIcon = 'tecnologia' | 'comunicacion' | 'estrategia';

export interface Pillar {
  title: string;
  description: string;
  icon: PillarIcon;
}

export interface Project {
  title: string;
  description: string;
  url?: string;
  image?: string;
}

/* ------------------------------------------------------------------ */
/* Marca e identidad                                                   */
/* ------------------------------------------------------------------ */

export interface LogoAsset {
  /** Ruta dentro de /public. */
  src: string;
  /** Medidas en pantalla (1x). El archivo tiene el doble para pantallas nítidas. */
  width: number;
  height: number;
}

export const brand = {
  /** Nombre visible y accesible de la marca. */
  name: 'SANS Studio',
  slogan: 'Web, ecommerce y publicidad. Con identidad propia.',
  footerLine: 'Diseño, comunicación y estrategia.',
  /** Texto alternativo del logo (y texto que se muestra si la imagen no carga). */
  logoAlt: 'SANS Studio',
  /**
   * Variantes del logo. Se generan desde los originales de assets-origen/
   * con `npm run logos`, que imprime las medidas para copiar acá.
   * - symbol:     la firma "S." sola (header, junto al nombre en texto)
   * - horizontal: "S." + STUDIO (footer)
   * - vertical:   "S." + SANS STUDIO (Quiénes somos y footer en celular; también en og.png)
   */
  logos: {
    symbol: { src: '/brand/logo-symbol.webp', width: 38, height: 48 },
    horizontal: { src: '/brand/logo-horizontal.webp', width: 146, height: 80 },
    vertical: { src: '/brand/logo-vertical.webp', width: 197, height: 240 },
  } satisfies Record<string, LogoAsset>,
};

/* ------------------------------------------------------------------ */
/* Datos legales y Política de privacidad                              */
/* ------------------------------------------------------------------ */

/**
 * COMPLETAR A MANO. Cada campo vacío ('') no se muestra en la página.
 * Se usan en la Política de privacidad (/privacidad/).
 */
export const legal = {
  /** Nombre y apellido del titular, o razón social si la hubiera. */
  ownerName: 'Santiago Lucero',
  /** CUIT del titular. Ejemplo: '20-12345678-9'. PENDIENTE. */
  taxId: '',
  /** Domicilio. Por ahora solo la localidad (sin calle). */
  address: 'La Plata, Argentina',
  /** Correo de contacto para consultas de privacidad. */
  email: 'neoncontact@gmail.com',
  /** Localidad que se muestra en la página y en la política. */
  location: 'La Plata, Argentina',
  /** Proveedor de hosting (p. ej. 'Netlify'). Vacío = texto general sin nombrar a nadie. */
  hostingProvider: '',
};

export const privacy = {
  /** Ruta de la página. */
  path: '/privacidad/',
  /** Fecha de la última actualización (AAAA-MM-DD). Cambiala cuando edites la política. */
  lastUpdated: '2026-11-23',
  footerLabel: 'Privacidad',
  /** Línea discreta junto al contacto por WhatsApp (con número configurado). */
  whatsappNote: 'Al continuar se abre WhatsApp. Más información en nuestra',
  /** Misma línea si el número se vuelve a vaciar (sin prometer nada). */
  noWhatsappNote: 'Más información sobre tus datos en nuestra',
  whatsappNoteLink: 'política de privacidad',
  /** Mensaje precargado para consultas sobre datos personales. */
  whatsappMessage: 'Hola, quiero hacer una consulta sobre mis datos personales.',
};

/* ------------------------------------------------------------------ */
/* Efectos visuales                                                    */
/* ------------------------------------------------------------------ */

export type EffectsIntensity = 'bajo' | 'medio' | 'alto';

export const effects = {
  /**
   * INTERRUPTOR GENERAL de efectos: 'bajo' | 'medio' | 'alto'.
   * Ajusta apariciones, elevación de tarjetas, brillo de
   * botones, resplandores de fondo y la velocidad del hero. Los valores de
   * cada nivel están en src/styles/index.css (html[data-fx=…]).
   * Con "reducir movimiento" activado en el sistema, todo queda quieto
   * igual, sea cual sea este valor.
   */
  intensity: 'medio' as EffectsIntensity,
};

/* ------------------------------------------------------------------ */
/* Fundador (opcional)                                                 */
/* ------------------------------------------------------------------ */

/** Nombre del fundador. Vacío = no se muestra en ningún lado. */
export const founderName = '';

/**
 * Foto real del fundador (opcional). null = la sección Quiénes somos se
 * arma sin ese espacio. Ejemplo: '/fundador.jpg' dentro de /public.
 */
export const founderPhoto: string | null = null;

/* ------------------------------------------------------------------ */
/* Contacto                                                            */
/* ------------------------------------------------------------------ */

export const contact = {
  /**
   * Número de WhatsApp en formato internacional, solo dígitos y sin "+".
   * Ejemplo para Argentina: '549XXXXXXXXXX'.
   * Vacío = los botones abren un aviso de "contacto próximamente".
   */
  whatsappNumber: '5492996567894',
  /** Mensaje inicial general de WhatsApp. Cada servicio tiene el suyo (services[].whatsappMessage). */
  defaultMessage: 'Hola, quiero consultar por un proyecto.',
  /** Correo de contacto general (se puede copiar con un clic en Contacto). */
  email: 'Neonstudio@gmail.com',
  /**
   * URL del perfil de Instagram. Vacío = la fila de Instagram no se muestra
   * (ni en Contacto ni en el footer). Al cargarla, aparece sola como enlace.
   */
  instagramUrl: '',
  location: 'La Plata, Argentina',
  labels: {
    whatsapp: 'WhatsApp',
    email: 'Correo',
    copyEmail: 'Copiar correo',
    copied: 'Copiado',
    social: 'Redes',
    instagram: 'Instagram',
    location: 'Ubicación',
  },
  /** Aviso que se usa solo si whatsappNumber vuelve a quedar vacío. */
  pendingDialog: {
    title: 'El contacto se habilita muy pronto',
    body: 'Estamos terminando de configurar el canal de WhatsApp. En breve vas a poder escribirnos directamente desde acá.',
    close: 'Entendido',
  },
};

/* ------------------------------------------------------------------ */
/* Proyectos (desactivado hasta tener trabajos reales)                */
/* ------------------------------------------------------------------ */

/**
 * Prueba real de trabajo. Hoy apagado: Tecnoherramientas todavía no está publicada.
 * Para activarlo: cargá el proyecto en `projects` y poné showProjects = true
 * (la sección y su ítem del menú aparecen solos). Ejemplo, con datos reales:
 *   { title: 'Tecnoherramientas', description: 'Qué se hizo, en una o dos líneas.', url: 'https://…', image: '/proyectos/tecnoherramientas.webp' }
 */
export const showProjects = false;
export const projects: Project[] = [];

/* ------------------------------------------------------------------ */
/* SEO                                                                 */
/* ------------------------------------------------------------------ */

export const seo = {
  title: 'SANS Studio',
  description:
    'Web, ecommerce y publicidad con identidad propia. Diseñamos páginas web, tiendas Shopify y campañas Meta para tu negocio.',
};

/* ------------------------------------------------------------------ */
/* Navegación                                                          */
/* ------------------------------------------------------------------ */

/**
 * Menú principal. El orden es el de las secciones en la página (así el
 * ítem activo cambia bien al hacer scroll). Cada target es el id de una sección.
 * Proyectos se suma solo cuando showProjects está activo.
 */
export const nav: NavItem[] = [
  { label: 'Servicios', target: 'servicios' },
  { label: 'Proceso', target: 'proceso' },
  { label: 'Quiénes somos', target: 'quienes-somos' },
  ...(showProjects && projects.length > 0 ? [{ label: 'Proyectos', target: 'proyectos' }] : []),
  { label: 'Preguntas', target: 'preguntas' },
  { label: 'Contacto', target: 'contacto' },
];

/** "Hablemos" del menú desplegable del celular (en la barra del header ya no va). */
export const headerCta = 'Hablemos';
/**
 * SIN USO desde la rama hero-firma: el "Hablemos" se sacó de la barra del header.
 * Si vuelve, este era su estilo desde 768 px:
 * - 'ghost': contorno fino violeta, fondo transparente (recomendado).
 * - 'link':  enlace de texto violeta claro con flecha fina.
 * En celular no aparece en el header: está al final del menú desplegable.
 */
export const headerCtaStyle: 'ghost' | 'link' = 'ghost';
export const skipLinkLabel = 'Saltar al contenido';

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

export const hero = {
  /** El título se arma como: titleStart + titleAccent (en violeta de marca). */
  titleStart: 'Web, ecommerce y publicidad.',
  titleAccent: 'Con identidad propia.',
  subtitle: 'Diseñamos páginas web, tiendas Shopify y campañas Meta para tu negocio.',
  /** Etiqueta chica, arriba y centrada. */
  eyebrow: 'SANS STUDIO',
  /** Nombre accesible de la firma 3D (role="img"). */
  signatureLabel: 'Firma de SANS Studio',
  /** Abre WhatsApp con contact.defaultMessage. */
  primaryCta: 'Hablemos por WhatsApp',
  secondaryCta: 'Ver servicios',
  /** Botón de pausa de la firma (oculto hasta recibir el foco; Escape también pausa). */
  pauseLabel: 'Pausar animación',
  resumeLabel: 'Reanudar animación',
};

/* ------------------------------------------------------------------ */
/* Servicios                                                           */
/* ------------------------------------------------------------------ */

export const servicesSection = {
  title: 'Soluciones digitales que impulsan ideas.',
  intro: 'Podés contratar cada servicio por separado o combinarlos.',
  includesLabel: 'Qué recibís',
  audienceLabel: 'Para quién es',
  /** Franja de compromisos debajo de las tarjetas. Solo estos dos. */
  commitmentsLabel: 'Nuestros compromisos',
  commitments: ['Respondemos todos los días.', 'Ajustes sin compromiso.'],
};

export const services: Service[] = [
  {
    id: 'web',
    number: '01',
    title: 'Web',
    description: 'Landing pages y sitios web que presentan tu marca con claridad.',
    includes: [
      'Secciones y diseño pensados para tu negocio.',
      'Se ve bien en celulares, tablets y computadoras.',
      'Botón de contacto directo para que te escriban.',
    ],
    audience: 'Emprendedores y profesionales que necesitan comenzar a construir su presencia digital.',
    icon: 'code',
    cta: 'Consultar por una web',
    whatsappMessage: 'Hola, quiero consultar por una web.',
    priceFrom: '',
  },
  {
    id: 'ecommerce',
    number: '02',
    title: 'Ecommerce',
    description: 'Tiendas en Shopify para mostrar tus productos y empezar a vender por internet.',
    includes: [
      'Personalización visual de la tienda.',
      'Categorías y productos organizados, adaptada a celulares.',
      'Configuración inicial según el alcance acordado.',
    ],
    audience: 'Negocios que quieren dar el paso hacia las ventas online.',
    icon: 'store',
    cta: 'Consultar por una tienda',
    whatsappMessage: 'Hola, quiero consultar por una tienda online.',
    priceFrom: '',
  },
  {
    id: 'publicidad',
    number: '03',
    title: 'Publicidad',
    description: 'Campañas en Meta Ads para llegar a tu audiencia.',
    includes: [
      'Análisis inicial del negocio y propuesta de campañas.',
      'Definición de públicos y configuración de las campañas.',
      'Seguimiento según el servicio contratado.',
    ],
    audience: 'Marcas que quieren crecer a través de publicidad digital.',
    icon: 'megaphone',
    cta: 'Consultar por publicidad',
    whatsappMessage: 'Hola, quiero consultar por publicidad en Meta.',
    priceFrom: '',
  },
];

/* ------------------------------------------------------------------ */
/* Quiénes somos                                                       */
/* ------------------------------------------------------------------ */

export const whoSection = {
  title: 'Quiénes somos',
  paragraphs: [
    'Somos un estudio digital independiente con base en La Plata. Trabajamos con emprendedores y negocios. Antes de diseñar, entendemos qué ofrecés, a quién querés llegar y qué necesitás resolver.',
  ],
  cta: 'Contanos tu idea',
  whatsappMessage: 'Hola, quiero contarles una idea.',
  pillarsTitle: 'Cómo pensamos cada proyecto',
  pillars: [
    {
      title: 'Tecnología',
      description: 'Sitios y tiendas que funcionan bien en cualquier pantalla y son fáciles de mantener.',
      icon: 'tecnologia',
    },
    {
      title: 'Comunicación',
      description: 'Mensajes claros que cuentan qué hacés y para quién, con una identidad coherente.',
      icon: 'comunicacion',
    },
    {
      title: 'Estrategia',
      description: 'Objetivos definidos antes de diseñar, para que cada decisión tenga un porqué.',
      icon: 'estrategia',
    },
  ] as Pillar[],
};

/* ------------------------------------------------------------------ */
/* Cómo trabajamos                                                     */
/* ------------------------------------------------------------------ */

export const processSection = {
  title: 'De tu idea a una presencia digital con propósito.',
  weDoLabel: 'Qué hacemos',
  youDoLabel: 'Qué necesitamos de vos',
  /** Cierre debajo de la línea de tiempo, con CTA a WhatsApp. */
  closing: 'Contanos qué querés lograr y te respondemos hoy.',
  closingCta: 'Escribinos por WhatsApp',
};

export const processSteps: ProcessStep[] = [
  {
    number: '01',
    title: 'Conversemos',
    weDo: 'Escuchamos tu idea, cómo funciona tu negocio y qué objetivos tenés.',
    youDo: 'Que nos cuentes qué querés lograr y a quién le querés llegar.',
  },
  {
    number: '02',
    title: 'Planifiquemos',
    weDo: 'Definimos el enfoque, las herramientas y una propuesta adaptada a tu proyecto.',
    youDo: 'Tu opinión sobre la propuesta y el material que ya tengas: logo, textos o fotos.',
  },
  {
    number: '03',
    title: 'Hagámoslo realidad',
    weDo: 'Desarrollamos el diseño, la web o la campaña, según el servicio acordado.',
    youDo: 'Tus comentarios sobre los avances y respuestas a nuestras consultas.',
  },
  {
    number: '04',
    title: 'Revisemos y entreguemos',
    weDo: 'Revisamos el resultado con vos, hacemos los ajustes acordados y preparamos la entrega o puesta en marcha.',
    youDo: 'Tu revisión final y el visto bueno para publicar.',
  },
];

/* ------------------------------------------------------------------ */
/* Preguntas frecuentes                                                */
/* ------------------------------------------------------------------ */

export const faqSection = {
  title: 'Antes de empezar, resolvamos tus dudas.',
};

export const faqs: FaqItem[] = [
  {
    question: '¿Necesito tener una marca o identidad visual definida?',
    answer:
      'No necesariamente. Podemos conversar sobre el estado actual de tu negocio y evaluar qué elementos necesitás para empezar.',
  },
  {
    question: '¿Puedo contratar solamente una página web?',
    answer:
      'Sí. Los servicios se pueden adaptar a las necesidades de cada proyecto, sin necesidad de contratar todo en conjunto.',
  },
  {
    question: '¿Trabajan con emprendimientos pequeños?',
    answer:
      'Sí. SANS Studio está pensado tanto para quienes están dando sus primeros pasos como para negocios que buscan seguir creciendo.',
  },
  {
    question: '¿Cuánto cuesta desarrollar una web o una tienda?',
    answer:
      'Depende del alcance. Intentamos ajustarnos a cada cliente: contanos qué necesitás y armamos una propuesta a tu medida, con el alcance definido en conjunto.',
  },
  {
    question: '¿Cómo puedo solicitar un presupuesto?',
    answer:
      'Podés escribirnos por WhatsApp, contarnos brevemente tu idea y conversar sobre los próximos pasos.',
  },
  {
    question: '¿Las campañas publicitarias incluyen el presupuesto para anuncios?',
    answer:
      'El presupuesto destinado a los anuncios se define por separado de los honorarios de gestión, de acuerdo con la propuesta acordada.',
  },
  {
    question: '¿Cuánto demora un proyecto?',
    answer:
      'Depende del alcance de cada proyecto. El plazo lo acordamos con vos junto con la propuesta, antes de empezar.',
  },
];

/* ------------------------------------------------------------------ */
/* Contacto / CTA final                                                */
/* ------------------------------------------------------------------ */

export const contactSection = {
  title: 'Un buen proyecto empieza con una conversación.',
  text: 'Contanos qué tenés en mente y te ayudamos a encontrar el siguiente paso para tu negocio.',
  cta: 'Hablemos por WhatsApp',
};

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

export const footer = {
  navTitle: 'Navegación',
  servicesTitle: 'Servicios',
  contactTitle: 'Contacto',
  contactCta: 'Escribinos por WhatsApp',
  locationTitle: 'Ubicación',
  rights: 'Todos los derechos reservados.',
};
