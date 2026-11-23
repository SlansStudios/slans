/**
 * SANS Studio — configuración central.
 *
 * Todo el contenido editable de la landing vive en este archivo:
 * textos, servicios, planes, preguntas frecuentes, contacto e identidad.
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
  tags: string[];
  icon: IconName;
  /** Mensaje inicial de WhatsApp de este servicio. */
  whatsappMessage: string;
}

export interface Benefit {
  number: string;
  title: string;
  description: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export interface Plan {
  id: string;
  name: string;
  audience: string;
  features: string[];
  /**
   * Precio opcional. Si queda vacío (''), la tarjeta muestra
   * `plansSection.customPriceLabel` ("Presupuesto personalizado").
   * Ejemplo: 'Desde $ 250.000'
   */
  price: string;
  cta: string;
  /** Mensaje de WhatsApp propio de este plan. */
  whatsappMessage: string;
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
  /** Nombre visible de la marca (en minúsculas, como el estudio). */
  name: 'sans',
  slogan: 'Web, ecommerce y publicidad. Con identidad propia.',
  footerLine: 'Diseño, comunicación y estrategia.',
  /** Texto alternativo del logo (y texto que se muestra si la imagen no carga). */
  logoAlt: 'sans',
  /**
   * Variantes del logo. Se generan desde los originales de assets-origen/
   * con `npm run logos`, que imprime las medidas para copiar acá.
   * - symbol:     la "S." sola (header)
   * - horizontal: "S." + STUDIO (footer)
   * - vertical:   "S." + SANS STUDIO (reserva; también se usa en og.png)
   */
  logos: {
    symbol: { src: '/brand/logo-symbol.webp', width: 31, height: 40 },
    horizontal: { src: '/brand/logo-horizontal.webp', width: 146, height: 80 },
    vertical: { src: '/brand/logo-vertical.webp', width: 131, height: 160 },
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
  lastUpdated: '2026-11-22',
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
   * Ajusta apariciones, elevación e inclinación de tarjetas, brillo de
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
   * URL del perfil de Instagram. Vacío = se muestra "Instagram · próximamente"
   * sin enlace. Al cargarla, pasa sola a ser un enlace.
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
    instagramSoon: 'próximamente',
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

export const showProjects = false;
export const projects: Project[] = [];

/* ------------------------------------------------------------------ */
/* SEO                                                                 */
/* ------------------------------------------------------------------ */

export const seo = {
  title: 'sans | Web, ecommerce y publicidad. Con identidad propia.',
  description:
    'Web, ecommerce y publicidad con identidad propia. Creamos experiencias digitales que combinan diseño, estrategia y crecimiento para tu negocio.',
};

/* ------------------------------------------------------------------ */
/* Navegación                                                          */
/* ------------------------------------------------------------------ */

export const nav: NavItem[] = [
  { label: 'Inicio', target: 'inicio' },
  { label: 'Servicios', target: 'servicios' },
  { label: 'Quiénes somos', target: 'quienes-somos' },
  { label: 'Planes', target: 'planes' },
  { label: 'Preguntas frecuentes', target: 'preguntas' },
];

export const headerCta = 'Hablemos';
/**
 * Estilo del "Hablemos" del header desde 768 px:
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
  eyebrow: 'Estudio digital independiente',
  /** El título se arma como: titleStart + titleAccent (en violeta de marca). */
  titleStart: 'Web, ecommerce y publicidad.',
  titleAccent: 'Con identidad propia.',
  subtitle:
    'Creamos experiencias digitales que combinan diseño, estrategia y crecimiento para tu negocio.',
  /** Abre WhatsApp con contact.defaultMessage. */
  primaryCta: 'Hablemos por WhatsApp',
  secondaryCta: 'Ver servicios',
  /** Nombre accesible de la lista de pastillas (enlaces a cada servicio). */
  pillsLabel: 'Servicios',
  /** Aviso de accesibilidad sobre la animación, junto al hero. */
  motionNote: 'La animación se puede pausar tocándola o con la tecla Escape.',
};

/* ------------------------------------------------------------------ */
/* Servicios                                                           */
/* ------------------------------------------------------------------ */

export const servicesSection = {
  title: 'Soluciones digitales que impulsan ideas.',
  intro:
    'Cada proyecto necesita algo distinto. En sans combinamos creatividad, tecnología y estrategia para encontrar el camino adecuado para tu marca.',
};

export const services: Service[] = [
  {
    number: '01',
    title: 'Desarrollo web',
    description:
      'Diseñamos landing pages y sitios web modernos, personalizados y adaptados a todos los dispositivos. Experiencias que presentan tu marca con claridad y profesionalismo.',
    tags: ['Landing Pages', 'Diseño Responsive', 'Sitios Web'],
    icon: 'code',
    id: 'web',
    whatsappMessage: 'Hola, quiero consultar por una web.',
  },
  {
    number: '02',
    title: 'Tiendas online',
    description:
      'Creamos experiencias de compra con Shopify para que puedas mostrar tus productos, construir tu identidad comercial y comenzar a vender online.',
    tags: ['Shopify', 'E-commerce', 'Diseño de tiendas'],
    icon: 'store',
    id: 'ecommerce',
    whatsappMessage: 'Hola, quiero consultar por una tienda online.',
  },
  {
    number: '03',
    title: 'Publicidad digital',
    description:
      'Planificamos y desarrollamos campañas publicitarias en Meta para conectar tu negocio con su audiencia y potenciar su presencia en Instagram y Facebook.',
    tags: ['Meta Ads', 'Instagram', 'Facebook'],
    icon: 'megaphone',
    id: 'publicidad',
    whatsappMessage: 'Hola, quiero consultar por publicidad en Meta.',
  },
];

/* ------------------------------------------------------------------ */
/* Quiénes somos                                                       */
/* ------------------------------------------------------------------ */

export const whoSection = {
  title: 'Un estudio independiente para quienes quieren animarse.',
  paragraphs: [
    'SANS es un estudio digital independiente. Trabajamos con emprendedores, profesionales y negocios que quieren construir su presencia en internet con claridad, criterio y una identidad propia.',
    'También acompañamos a quienes están por dar el primer paso: personas que quieren lanzarse como freelancers, mostrar lo que hacen y ordenar su propuesta antes de salir a ofrecerla.',
    'Si tenés un proyecto o una idea, o querés colaborar con sans, escribinos y lo conversamos.',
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
  quote:
    'La tecnología construye. La comunicación conecta. La estrategia hace que todo tenga sentido.',
};

/* ------------------------------------------------------------------ */
/* Beneficios                                                          */
/* ------------------------------------------------------------------ */

export const benefitsSection = {
  title: 'Tu proyecto merece algo más que una solución genérica.',
};

export const benefits: Benefit[] = [
  {
    number: '01',
    title: 'Una propuesta a tu medida',
    description:
      'Cada negocio tiene necesidades y presupuestos diferentes. Buscamos soluciones acordes con tus objetivos y tu etapa de crecimiento.',
  },
  {
    number: '02',
    title: 'Comunicación sin intermediarios',
    description:
      'Trabajás directamente con la persona responsable de desarrollar tu proyecto, con un diálogo claro desde el comienzo.',
  },
  {
    number: '03',
    title: 'Acompañamiento real',
    description:
      'Desde las primeras ideas hasta la entrega, priorizamos una comunicación cercana y el seguimiento del proceso.',
  },
];

/* ------------------------------------------------------------------ */
/* Cómo trabajamos                                                     */
/* ------------------------------------------------------------------ */

export const processSection = {
  title: 'De tu idea a una presencia digital con propósito.',
};

export const processSteps: ProcessStep[] = [
  {
    number: '01',
    title: 'Conversemos',
    description:
      'Nos contás sobre tu negocio, qué necesitás y cuáles son tus objetivos.',
  },
  {
    number: '02',
    title: 'Planifiquemos',
    description:
      'Definimos el enfoque, las herramientas y una propuesta adaptada a tu proyecto.',
  },
  {
    number: '03',
    title: 'Hagámoslo realidad',
    description:
      'Desarrollamos el diseño, la web o la estrategia publicitaria de acuerdo con el servicio contratado.',
  },
  {
    number: '04',
    title: 'Demos el siguiente paso',
    description:
      'Revisamos el resultado, realizamos los ajustes acordados y preparamos la entrega o puesta en marcha.',
  },
];

/* ------------------------------------------------------------------ */
/* Planes                                                              */
/* ------------------------------------------------------------------ */

export const plansSection = {
  title: 'Una solución para cada etapa de tu negocio.',
  customPriceLabel: 'Presupuesto personalizado',
  includesLabel: 'Incluye',
  note: 'Los servicios incluidos son orientativos. El alcance definitivo de cada proyecto se define en conjunto con cada cliente.',
};

export const plans: Plan[] = [
  {
    id: 'presencia',
    name: 'Plan Presencia',
    audience:
      'Para emprendedores y profesionales que necesitan comenzar a construir su presencia digital.',
    features: [
      'Landing page personalizada.',
      'Diseño responsive.',
      'Secciones adaptadas al negocio.',
      'Botón de contacto.',
      'Propuesta personalizada.',
    ],
    price: '',
    cta: 'Consultar este plan',
    whatsappMessage:
      'Hola, vengo de la web de SANS Studio y me gustaría consultar por el Plan Presencia.',
  },
  {
    id: 'ecommerce',
    name: 'Plan E-commerce',
    audience: 'Para negocios que quieren dar el paso hacia las ventas online.',
    features: [
      'Desarrollo de tienda en Shopify.',
      'Personalización visual.',
      'Organización de categorías y productos.',
      'Adaptación a dispositivos móviles.',
      'Configuración inicial según el alcance acordado.',
    ],
    price: '',
    cta: 'Consultar este plan',
    whatsappMessage:
      'Hola, vengo de la web de SANS Studio y me gustaría consultar por el Plan E-commerce.',
  },
  {
    id: 'impulso',
    name: 'Plan Impulso',
    audience:
      'Para marcas que necesitan desarrollar su presencia a través de publicidad digital.',
    features: [
      'Análisis inicial del negocio.',
      'Propuesta de campañas Meta Ads.',
      'Definición de públicos.',
      'Configuración de campañas.',
      'Seguimiento según el servicio contratado.',
    ],
    price: '',
    cta: 'Consultar este plan',
    whatsappMessage:
      'Hola, vengo de la web de SANS Studio y me gustaría consultar por el Plan Impulso.',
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
      'Sí. sans está pensado tanto para quienes están dando sus primeros pasos como para negocios que buscan seguir creciendo.',
  },
  {
    question: '¿Cuánto cuesta desarrollar una web o una tienda?',
    answer:
      'Depende del tipo de proyecto, sus funcionalidades y su alcance. Por eso preparamos presupuestos personalizados.',
  },
  {
    question: '¿Acompañan a quienes quieren empezar como freelancers?',
    answer:
      'Sí. Podemos ayudarte a ordenar tu propuesta, armar tu presencia online y pensar cómo presentarte. Los clientes y los ingresos dependen de muchos factores, así que no los prometemos: lo que sí ofrecemos es acompañarte en el proceso.',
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
      'El plazo depende de su complejidad y de los materiales necesarios. Se acuerda una estimación durante la planificación inicial.',
  },
];

/* ------------------------------------------------------------------ */
/* Contacto / CTA final                                                */
/* ------------------------------------------------------------------ */

export const contactSection = {
  title: 'Un buen proyecto empieza con una conversación.',
  text: 'Contanos qué tenés en mente. En sans te ayudamos a encontrar el siguiente paso para tu negocio.',
  cta: 'Hablemos por WhatsApp',
  note: 'Sin formularios complicados. Una conversación directa para empezar.',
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
