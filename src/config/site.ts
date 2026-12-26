/**
 * Slans Studio — configuración central (el nombre se define en brand.name).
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
  /** "Qué recibís": de 2 a 4 líneas concretas. */
  includes: string[];
  /** "Para quién es". */
  audience: string;
  icon: IconName;
  /**
   * PDF del plan (en public/planes/), escrito con asset('/planes/archivo.pdf')
   * para que respete la carpeta de publicación (base en vite.config.ts).
   * Vacío ('') = la tarjeta no muestra "Ver plan" (nunca un enlace roto).
   */
  planPdf: string;
  /**
   * Peso del PDF, solo si pasa de 1 MB (p. ej. '2,4 MB'): se muestra junto a
   * "Ver plan". Vacío = no se muestra.
   */
  planPdfSize: string;
  /** Mensaje inicial de WhatsApp de este servicio (enlace "Consultanos por WhatsApp"). */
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

/** Etiqueta corta del listado (sobre la descripción), p. ej. "Tienda Shopify". */
export type ProjectType = 'Tienda Shopify' | 'Web' | 'Curso online' | 'Campaña Meta' | 'Bocetos' | 'Otro';

export interface ProjectImage {
  /** Versión del listado (800 × 500). */
  src: string;
  /** Versión grande del caso de estudio (1280 × 800). */
  srcLarge: string;
  width: number;
  height: number;
  /** Qué muestra la captura (texto alternativo en el caso de estudio). */
  caption: string;
}

/** Lo que comparten todos los proyectos del listado. */
interface ProjectBase {
  /** Identificador corto (minúsculas y guiones): nombre de las imágenes y de los id. */
  id: string;
  /** Nombre del proyecto: el título grande de la fila y del caso de estudio. */
  name: string;
  /** Etiqueta del listado. */
  type: ProjectType;
  /** Plan contratado (opcional): etiqueta de la tarjeta. Sin plan se muestra `type`. */
  service?: string;
  /** Degradado de su tarjeta (135°, de `from` a `to`), con texto blanco encima. */
  color: { from: string; to: string };
  /**
   * Logo (opcional): public/trabajos/<id>-logo.webp, recortado al contenido y
   * de 96 px de alto. Decorativo (alt=""): el nombre ya está escrito al lado.
   */
  logo?: { src: string; width: number; height: number };
  /** Listado: una línea, dos como mucho. */
  description: string;
  /**
   * Capturas (la primera es la home). En el listado rotan solas; en el caso
   * de estudio se pasan a mano. Se arman con capturasProyecto() (más abajo).
   */
  images: ProjectImage[];
}

/**
 * Proyecto con página propia dentro del sitio (Slans Lab → /lab): en
 * Proyectos, su botón abre la ventana del Lab (LabModal) en lugar de un caso de estudio.
 */
export interface RouteProject extends ProjectBase {
  /** Ruta interna, p. ej. asset('/lab'). */
  route: string;
  /** Texto del botón, p. ej. 'Entrar al Lab'. */
  routeLabel: string;
}

/** Proyecto con caso de estudio (ventana emergente) y enlace al sitio en vivo. */
export interface CaseProject extends ProjectBase {
  route?: undefined;
  /** Caso de estudio: "Categoría / Plataforma", p. ej. "Ecommerce / Shopify". */
  category: string;
  platform: string;
  /** Caso de estudio: el objetivo, en una o dos oraciones. */
  objective: string;
  /** Caso de estudio: tres decisiones de diseño, breves. */
  decisions: string[];
  /** Sitio en vivo ("Visitar tienda", se abre en una pestaña nueva). */
  url: string;
  /** Texto del botón al sitio, si no es una tienda (p. ej. 'Visitar curso'). Vacío = projectsSection.visitLabel. */
  visitLabel?: string;
}

export type Project = CaseProject | RouteProject;

/** Testimonio en video vertical (9:16). */
export interface Testimonial {
  src: string;
  poster: string;
  width: number;
  height: number;
  name: string;
  role: string;
}

/* ------------------------------------------------------------------ */
/* Marca e identidad                                                   */
/* ------------------------------------------------------------------ */

export interface LogoAsset {
  /** Ruta dentro de /public. */
  src: string;
  /** Opcional: versión al doble de resolución (srcset 2x). Sin ella, `src` ya viene al doble. */
  src2x?: string;
  /** Medidas en pantalla (1x). El archivo tiene el doble para pantallas nítidas. */
  width: number;
  height: number;
}

/**
 * Carpeta donde está publicada la página ('/': la raíz del dominio).
 * La define Vite (base en vite.config.ts).
 */
export const BASE: string = import.meta.env?.BASE_URL ?? '/';

/**
 * Convierte una ruta de public/ escrita desde la raíz ('/video/x.mp4') en la
 * ruta real según dónde esté publicada la página. Las URLs completas
 * (https://…) quedan igual.
 */
export const asset = (path: string) => (path.startsWith('/') && !path.startsWith('//') ? BASE + path.slice(1) : path);

export const brand = {
  /**
   * NOMBRE DE LA MARCA: único lugar donde se escribe. Lo leen la página, el
   * <title> y las etiquetas para compartir de index.html y privacidad/, y el
   * manifest (vite.config.ts los completa al compilar).
   */
  name: 'Slans Studio',
  /** Versión corta (íconos de la pantalla de inicio del celular). */
  shortName: 'Slans',
  slogan: 'Web, ecommerce y publicidad. Con identidad propia.',
  footerLine: 'Diseño, comunicación y estrategia.',
  /** Texto alternativo del logo (y texto que se muestra si la imagen no carga). */
  get logoAlt() {
    return this.name;
  },
  /**
   * Variantes del logo. Se generan desde los originales de assets-origen/
   * con `npm run logos`, que imprime las medidas para copiar acá.
   * Para cambiar un logo: reemplazá su PNG en assets-origen/ (mismo nombre)
   * y corré `npm run logos`; las rutas de acá no cambian.
   * - symbol:     la firma "S." sola (header en celular)        ← logo.png
   * - horizontal: "S." + STUDIO (header y footer en escritorio)  ← logohorizontal.png
   * - vertical:   "S." + SLANS STUDIO (Quiénes somos, footer en celular y og.png) ← logovertical.png
   *   (src2x: versión para pantallas de alta densidad)
   */
  logos: {
    symbol: { src: asset('/brand/logo-symbol.webp'), width: 38, height: 48 },
    horizontal: { src: asset('/brand/logo-horizontal.webp'), width: 146, height: 80 },
    vertical: { src: asset('/brand/logo-vertical.webp'), src2x: asset('/brand/logo-vertical@2x.webp'), width: 200, height: 240 },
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
  email: 'slanscontacto@gmail.com',
  /** Localidad que se muestra en la página y en la política. */
  location: 'La Plata, Argentina',
  /** Proveedor de hosting (p. ej. 'Netlify'). Vacío = texto general sin nombrar a nadie. */
  hostingProvider: 'Netlify',
};

export const privacy = {
  /** Ruta de la página. */
  path: asset('/privacidad/'),
  /** Fecha de la última actualización (AAAA-MM-DD). Cambiala cuando edites la política. */
  lastUpdated: '2026-12-23',
  footerLabel: 'Privacidad',
  /** Línea discreta junto al contacto por WhatsApp. */
  whatsappNote: 'Al continuar se abre WhatsApp. Más información en nuestra',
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
/* Pantalla de bienvenida (splash)                                     */
/* ------------------------------------------------------------------ */

export type SplashFrecuencia = 'sesion' | 'siempre';

/**
 * Etapas de la bienvenida, en orden (src/lib/splash.ts las recorre):
 * - 'apertura': pantalla violeta con la firma sólida (oscura) grande y
 *   centrada y el nombre arriba (Figma "splash screen 1").
 * - 'cierre': el violeta se achica como un cuadrado hacia el centro de la
 *   firma; afuera queda el fondo del sitio y la firma sólida, del mismo
 *   color, se funde con él. El nombre pasa a violeta.
 * - 'bienvenida': el cuadrado y el relleno se desvanecen, aparecen los
 *   contornos de la firma y la firma va a la izquierda; entra el mensaje
 *   (Figma "splash screen").
 * - 'pausa': quieto.
 * - 'inicio': la firma va a su lugar del Inicio, se va lo que quede de la
 *   bienvenida y entran título, descripción y botón ('entrada': desde la
 *   izquierda o desde abajo).
 */
export type SplashEtapa =
  | { tipo: 'apertura'; ms: number }
  | { tipo: 'cierre'; ms: number }
  | { tipo: 'bienvenida'; ms: number }
  | { tipo: 'pausa'; ms: number }
  | { tipo: 'inicio'; ms: number; entrada: 'izquierda' | 'abajo' };

/**
 * Pantalla de bienvenida al entrar por el Inicio (/). La firma es UNA sola
 * en toda la secuencia: la firma 3D del hero (HeroSignature), que durante la
 * bienvenida se dibuja encima del violeta; solo cambian la opacidad de su
 * relleno sólido, la de sus contornos y su posición/escala (transform).
 * - Se omite con "reducir movimiento", con effects.intensity = 'bajo', con la
 *   animación pausada, al entrar directo a otra ruta y (con 'sesion') si ya
 *   se vio en la pestaña.
 * - Se saltea con cualquier tecla (Escape, Enter…), clic o toque.
 * - Para verla de nuevo mientras se trabaja: agregar ?splash=1 a la URL
 *   (por ejemplo http://localhost:5173/?splash=1).
 * El fondo violeta y los textos están en index.html (se ven desde el primer
 * pintado; vite.config.ts copia estos valores); la lógica, en
 * src/lib/splash.ts.
 */
export const splash = {
  /** false = nunca se muestra. */
  enabled: true,
  /**
   * 'sesion': una vez por pestaña (guarda splash-visto=1 en sessionStorage,
   * que se borra al cerrarla; ver la política de privacidad).
   * 'siempre': en cada carga del Inicio.
   */
  frecuencia: 'sesion' as SplashFrecuencia,
  /** Violeta de la apertura (fill del frame "splash screen 1" de Figma). Oscuro encima: 5,44:1. */
  violeta: '#9374f2',
  /** Fondo oscuro del sitio (= --color-bg en src/styles/index.css): color de la firma sólida y del nombre. */
  fondo: '#101014',
  /** Celular: el mismo corte que usa el resto del sitio (hasta 767 px). */
  celular: '(max-width: 47.99rem)',
  /** Etapas en escritorio y en celular (tiempos en milisegundos). */
  etapas: {
    escritorio: [
      { tipo: 'apertura', ms: 700 },
      { tipo: 'cierre', ms: 900 },
      { tipo: 'bienvenida', ms: 650 },
      { tipo: 'pausa', ms: 1200 },
      { tipo: 'inicio', ms: 850, entrada: 'izquierda' },
    ],
    celular: [
      { tipo: 'apertura', ms: 700 },
      { tipo: 'cierre', ms: 900 },
      { tipo: 'inicio', ms: 900, entrada: 'abajo' },
    ],
  } satisfies Record<'escritorio' | 'celular', SplashEtapa[]>,
  /** Curva de todos los movimientos. */
  curva: 'cubic-bezier(0.22, 1, 0.36, 1)',
  /** Cambio de color del nombre (oscuro → violeta) durante el cierre. */
  nombreMs: 300,
  /** Desvanecer el cuadrado y aparecer los contornos. */
  fundidoMs: 300,
  /** Entrada del texto (cada elemento) y demora entre uno y otro. */
  textoMs: 550,
  cascadaMs: 80,
  /** Firma sólida: alto respecto de la pantalla (Figma: 745 / 920) y ancho máximo en celular. */
  firmaAlto: 0.81,
  firmaAnchoMax: 0.84,
  /** Lado del cuadrado, respecto del alto de la firma. */
  cuadrado: 0.35,
  /** Mensaje de la bienvenida (solo escritorio). */
  mensaje: ['Diseñamos', 'tu personalidad.'] as const,
  /** Si la página tardó más que esto en dibujar la firma, no se espera: va directo al Inicio. */
  limiteCargaMs: 2500,
  /**
   * Tope de toda la secuencia, desde que empieza (ms; dura ~4,3 s). Si por
   * algo no terminó (equipo muy lento, un error), se fuerza el estado final
   * del Inicio: el sitio nunca queda tapado. Lo aplica splash.ts y, si el
   * JavaScript fallara, la red de seguridad de index.html (a limiteCargaMs +
   * topeMs + 500 ms de la carga: la secuencia empieza, como mucho, a
   * limiteCargaMs).
   */
  topeMs: 6000,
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
   * Lo usan todos los botones y enlaces de WhatsApp de la web.
   */
  whatsappNumber: '5492215975348',
  /** Mensaje inicial general de WhatsApp. Cada servicio tiene el suyo (services[].whatsappMessage). */
  defaultMessage: 'Hola, quiero consultar por un proyecto.',
  /** Correo de contacto general (se puede copiar con un clic en Contacto). */
  email: 'slanscontacto@gmail.com',
  /**
   * URL del perfil de Instagram. Vacío = la fila de Instagram no se muestra
   * (ni en Contacto ni en el footer). Al cargarla, aparece sola como enlace.
   */
  instagramUrl: 'https://www.instagram.com/slansstudios/',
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
};

/* ------------------------------------------------------------------ */
/* SEO                                                                 */
/* ------------------------------------------------------------------ */

export const seo = {
  title: `${brand.name} | Más allá de lo digital`,
  description:
    'Web, ecommerce y publicidad con identidad propia. Diseñamos páginas web, tiendas Shopify y campañas Meta para tu negocio.',
};

/**
 * Las dos vistas de la página (ver src/lib/route.ts):
 * - Inicio (/): solo el banner.
 * - Sitio (/sitio): Quiénes somos, Proyectos, Servicios, Proceso, Preguntas y Contacto.
 *   Cada sección tiene su enlace directo: /sitio/proyectos, /sitio/contacto…
 * title: lo que muestra la pestaña del navegador en cada vista.
 */
export const views = {
  inicio: { title: seo.title },
  sitio: { title: `Quiénes somos y servicios | ${brand.name}` },
  lab: { title: `Slans Lab: bocetos de diseño | ${brand.name}` },
  'lab-scroll': { title: `Boceto: portfolio de scroll lateral | Slans Lab` },
  'lab-luz': { title: `Firma de luz (temporal) | Slans Lab` }, // TEMPORAL
};

/** Botón del header (WhatsApp). */
export const headerCta = 'Hablemos';

/* ------------------------------------------------------------------ */
/* Botones                                                             */
/* ------------------------------------------------------------------ */

/**
 * Variantes del único componente <Button> (src/components/ui/Button.tsx).
 * - 'brillo': "Brillo translúcido" (assets-origen/botones.png). Sus valores
 *   (radio, alto, colores de cada estado) están en src/styles/index.css,
 *   tokens --btn-*.
 */
export type ButtonVariant = 'brillo';

export const buttons = {
  /** Variante por defecto de todos los botones del sitio. */
  variant: 'brillo' as ButtonVariant,
  /** Flecha ↗ por defecto (cada botón puede apagarla con arrow={false}). */
  arrow: true,
};
export const skipLinkLabel = 'Saltar al contenido';

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

export const hero = {
  /** El título se arma como: titleStart + titleAccent (en violeta de marca). */
  titleStart: 'Tu web, ecommerce y publicidad',
  titleAccent: 'Con identidad propia.',
  subtitle: 'Diseñamos páginas web, tiendas Shopify y campañas Meta para tu negocio.',
  /** Etiqueta chica, arriba y centrada. Se escribe normal: las mayúsculas las pone el CSS (.hero-eyebrow). */
  eyebrow: brand.name,
  /** Nombre accesible de la firma 3D (role="img"). */
  signatureLabel: `Firma de ${brand.name}`,
  /** SIN USO: el banner quedó solo con "Conocé Slans". Si vuelve, abría WhatsApp con contact.defaultMessage. */
  primaryCta: 'Hablemos por WhatsApp',
  /** Botón del Inicio: lleva al resto del sitio (/sitio), que empieza en Quiénes somos. */
  secondaryCta: 'Conocé Slans',
  /** Botón de pausa de la firma (oculto hasta recibir el foco; Escape también pausa). */
  pauseLabel: 'Pausar animación',
  resumeLabel: 'Reanudar animación',
};

/* ------------------------------------------------------------------ */
/* Servicios                                                           */
/* ------------------------------------------------------------------ */

export const servicesSection = {
  title: 'Diseñamos tu presencia digital',
  intro: 'Podés contratar cada servicio por separado o combinarlos.',
  /** Botón de cada plan: abre su PDF (services[].planPdf) en una pestaña nueva. */
  planCta: 'Ver plan',
  /** Enlace secundario debajo de "Ver plan": abre WhatsApp con el mensaje del servicio. */
  planWhatsapp: 'Consultanos por WhatsApp',
  includesLabel: 'Qué recibís',
  audienceLabel: 'Para quién es',
  /** Debajo de las tarjetas: los tres pilares (reemplazan a la franja de compromisos). */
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
  /* SIN USO: la franja de compromisos se reemplazó por los pilares.
  commitmentsLabel: 'Nuestros compromisos',
  commitments: ['Respondemos todos los días.', 'Ajustes sin compromiso.'],
  */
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
    planPdf: asset('/planes/planweb.pdf'),
    planPdfSize: '',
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
    planPdf: asset('/planes/planshopify.pdf'),
    planPdfSize: '',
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
      'Armado y adaptación de los anuncios (historias, reels y feed) a partir de tu material. Te decimos qué filmar.',
      'Seguimiento según el servicio contratado.',
    ],
    audience: 'Marcas que quieren crecer a través de publicidad digital.',
    icon: 'megaphone',
    planPdf: asset('/planes/planmeta.pdf'),
    planPdfSize: '',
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
    'Somos un estudio independiente de La Plata. Diseñamos páginas web a medida, tiendas online en Shopify, de la que somos partner, y creamos campañas en Meta para que tu proyecto llegue a más personas. Antes de diseñar, entendemos qué ofrecés, a quién querés llegar y qué necesitás resolver.',
  ],
  /** Botón de la sección: lleva a Proyectos (se oculta si no hay proyectos). */
  cta: 'Ver nuestros trabajos',
  /*
   * PÁRRAFOS SOBRE FREELANCERS (en pausa, no se muestran). Para retomarlos,
   * descomentá y agregalos a `paragraphs`. Ya están sin "reclutar", sin
   * promesas y sin credenciales:
   *
   * 'También acompañamos a quienes están por dar el primer paso: personas que quieren lanzarse como freelancers, mostrar lo que hacen y ordenar su propuesta antes de salir a ofrecerla.',
   * 'Si tenés un proyecto o una idea, o querés colaborar con el estudio, escribinos y lo conversamos.',
   */

  /**
   * Video de presentación (a la derecha del texto, 16:9).
   * Mientras `src` esté vacío se muestra un marcador "Próximamente".
   * `visible: false` lo oculta (sin dejar hueco).
   * Los archivos van en public/videos/; las rutas empiezan con "/".
   */
  video: {
    visible: true,
    /** Archivo mp4 (H.264). */
    src: '/videos/quienes-somos.mp4',
    /** Imagen que se ve antes de reproducir (jpg o webp, 16:9). */
    poster: '/videos/quienes-somos.jpg',
    /** Subtítulos WebVTT opcionales. Vacío: el video ya los trae incrustados. */
    captions: '',
    captionsLabel: 'Español',
    /** Texto completo del video. Si está vacío, no aparece "Leer transcripción". */
    transcript: '',
    /** Nombre accesible del video y texto del marcador. */
    title: 'Quiénes somos',
    placeholder: `Próximamente: así funciona ${brand.name}`,
    transcriptLabel: 'Leer transcripción',
  },
};

/* ------------------------------------------------------------------ */
/* Proyectos (sección /sitio/proyectos y su caso de estudio)          */
/* ------------------------------------------------------------------ */

export const projectsSection = {
  title: 'Proyectos seleccionados',
  intro: 'Abrí cada proyecto para conocer el caso de estudio y las decisiones detrás del diseño.',
  /** Botón de cada proyecto: abre el caso de estudio. */
  viewLabel: 'Ver proyecto',
  caseLabel: 'Caso de estudio',
  decisionsTitle: 'Decisiones de diseño',
  visitLabel: 'Visitar tienda',
  /** Se suma, solo para lectores de pantalla, a "Visitar tienda". */
  newTab: 'se abre en una pestaña nueva',
  close: 'Cerrar caso de estudio',
  prevImage: 'Imagen anterior',
  nextImage: 'Imagen siguiente',
};

/**
 * Testimonios en video (debajo de los proyectos, dentro de la misma sección).
 * Vacío = no se muestra el bloque. Mientras `name` o `role` digan
 * '[COMPLETAR]', ese texto no aparece en la página.
 */
export const testimonialsTitle = 'Lo que dicen nuestros clientes';
export const testimonials: Testimonial[] = [
  {
    src: asset('/videos/testimonio-1.mp4'),
    poster: asset('/videos/testimonio-1.jpg'),
    width: 720,
    height: 1280,
    name: 'Lucas',
    role: 'IDE · Diseño web',
  },
  {
    src: asset('/videos/testimonio-2.mp4'),
    poster: asset('/videos/testimonio-2.jpg'),
    width: 576,
    height: 1024,
    name: 'Matías',
    role: 'Tecnoherramientas · Tienda Shopify y campaña Meta',
  },
];

/**
 * Capturas de un proyecto: public/trabajos/<id>.webp (la home) y luego
 * <id>-2.webp, <id>-3.webp…, una por cada texto de `captions` (qué muestra
 * cada una, en orden). La versión grande está en public/trabajos/grande/.
 * Las genera `npm run trabajos`.
 */
const capturasProyecto = (id: string, captions: string[]): ProjectImage[] =>
  captions.map((caption, i) => {
    const file = `${id}${i === 0 ? '' : `-${i + 1}`}.webp`;
    return {
      src: asset(`/trabajos/${file}`),
      srcLarge: asset(`/trabajos/grande/${file}`),
      width: 800,
      height: 500,
      caption,
    };
  });

/**
 * Proyectos reales, en el orden en que se muestran (todos arrancan
 * cerrados). Vacío = no se muestran ni la sección ni su enlace del menú.
 * Solo trabajos reales: nada de clientes, cifras ni testimonios inventados.
 *
 * Para agregar uno (no hace falta tocar componentes):
 * 1. Capturá a 1440 × 900 la home (assets-origen/trabajos/<id>.png) y
 *    otras páginas (<id>-2.png, <id>-3.png…), sin popups.
 * 2. Corré `npm run trabajos`: deja cada una en public/trabajos/ como WebP,
 *    en tamaño de listado y grande.
 * 3. Sumá un objeto al arreglo. Ejemplo:
 *
 *   {
 *     id: 'nombre-de-la-tienda',
 *     name: 'Nombre de la tienda',
 *     type: 'Tienda Shopify', // 'Tienda Shopify' | 'Web' | 'Campaña Meta' | 'Otro'
 *     service: 'Plan tienda Shopify', // opcional
 *     color: { from: '#093f47', to: '#12a7a3' },
 *     category: 'Ecommerce',
 *     platform: 'Shopify',
 *     logo: { src: asset('/trabajos/nombre-de-la-tienda-logo.webp'), width: 96, height: 96 }, // opcional
 *     description: 'Qué es y qué vende, en una línea.',
 *     objective: 'El objetivo fue…',
 *     decisions: ['Primera decisión.', 'Segunda decisión.', 'Tercera decisión.'],
 *     images: capturasProyecto('nombre-de-la-tienda', ['Página de inicio', 'Página de producto']),
 *     url: 'https://…',
 *   },
 */
export const projects: Project[] = [
  {
    id: 'tecnoherramientas',
    name: 'Tecnoherramientas',
    type: 'Tienda Shopify',
    service: 'Plan tienda Shopify + campaña Meta',
    color: { from: '#093f47', to: '#12a7a3' },
    category: 'Ecommerce',
    platform: 'Shopify',
    logo: { src: asset('/trabajos/tecnoherramientas-logo.webp'), width: 111, height: 96 },
    description: 'Tienda online de herramientas de Neuquén, con envíos a todo el país y descuento por transferencia.',
    // Textos provisionales del caso de estudio
    objective:
      'El objetivo fue facilitar la búsqueda y compra de herramientas para un negocio de Neuquén con envíos a todo el país.',
    decisions: [
      'Catálogo organizado por categorías.',
      'Promociones visibles desde la portada.',
      'Acceso directo a productos destacados.',
    ],
    images: capturasProyecto('tecnoherramientas', [
      'Página de inicio',
      'Colección «Herramientas a batería»',
      'Producto «Llave de impacto TOTAL»',
      'Colección «Kits»',
      'Producto «Caja Dyllu 16″»',
      'Página de inicio, productos destacados',
    ]),
    url: 'https://tecnoherramientasnqn-2.myshopify.com/',
  },
  {
    id: 'beauty-by-josefina',
    name: 'Beauty By Josefina',
    type: 'Tienda Shopify',
    service: 'Plan tienda Shopify',
    color: { from: '#6e3a92', to: '#d9a6e8' },
    category: 'Ecommerce',
    platform: 'Shopify',
    logo: { src: asset('/trabajos/beauty-by-josefina-logo.webp'), width: 95, height: 96 },
    description: 'Tienda online de belleza: pestañas postizas en kits y sets.',
    // Textos provisionales del caso de estudio
    objective:
      'El objetivo fue desarrollar una tienda de belleza que facilite la exploración y compra de productos, manteniendo una identidad visual coherente con la marca.',
    decisions: [
      'Organización de productos por kits y sets.',
      'Protagonismo de las imágenes de producto.',
      'Navegación orientada a la experiencia móvil.',
    ],
    // La última captura tiene una cuenta regresiva a Navidad: recapturar después
    images: capturasProyecto('beauty-by-josefina', [
      'Página de inicio',
      'Colección «Kit de pestañas»',
      'Producto «Set 30D+40D+50D+60D»',
      'Colección «Más vendidos»',
      'Producto «Kit completo W02+40D»',
      'Página de inicio, sección «Empezá acá»',
    ]),
    url: 'https://beautybyjosefina.myshopify.com/',
  },
  {
    id: 'ide',
    name: 'IDE',
    type: 'Curso online',
    service: 'Plan diseño web',
    color: { from: '#0a2766', to: '#2a5fd0' },
    category: 'Curso de marca personal',
    platform: 'Web',
    logo: { src: asset('/trabajos/ide-logo.webp'), width: 181, height: 96 },
    description:
      'Curso online de marca personal en cuatro módulos, hecho para la materia final de la Tecnicatura en Comunicación Digital (FPyCS, UNLP).',
    objective:
      'Mis compañeros de la Tecnicatura en Comunicación Digital de la Facultad de Periodismo y Comunicación Social (UNLP) impulsaron un curso de marca personal y me pidieron que lo desarrolle para rendir la materia final. El objetivo fue convertir su contenido en una plataforma que acompañe a cada persona desde analizar su perfil hasta armar un plan de 15 días.',
    decisions: [
      'Recorrido en cuatro módulos (Mirarte, Definirte, Comunicarte y Planificarte), cada uno con su cuestionario.',
      'Cuentas de usuario para guardar el progreso y retomarlo desde cualquier dispositivo.',
      'Una tarjeta de marca personal como certificado, armada con los datos de cada persona.',
    ],
    images: capturasProyecto('ide', [
      'Página de inicio',
      'Los cuatro módulos y el progreso del curso',
      'Registro: crear cuenta',
      '¿Quiénes somos?',
      'Foro de la comunidad',
      'Preguntas frecuentes',
    ]),
    url: 'https://ide-by2.pages.dev/',
    visitLabel: 'Visitar curso',
  },
  {
    // Sin caso de estudio: el botón abre la ventana del Lab (LabModal) con los bocetos.
    id: 'slans-lab',
    name: 'Slans Lab',
    type: 'Bocetos',
    color: { from: '#14111f', to: '#4a3a9e' },
    description:
      'Diseños en boceto: ideas y experimentos visuales de Slans Studio antes de pasar a producción.',
    images: capturasProyecto('slans-lab', [
      'Mitad, cafetería: página de inicio',
      'La Larga, restaurante: página de inicio',
      'Portfolio de estilos: página de inicio',
    ]),
    route: asset('/lab'),
    routeLabel: 'Entrar al Lab',
  },
];

/* ------------------------------------------------------------------ */
/* Slans Lab (/lab): bocetos de diseño                                */
/* ------------------------------------------------------------------ */

export interface LabSketch {
  id: string;
  title: string;
  /** Etiqueta al lado del número. */
  tag: string;
  description: string;
  route: string;
  /** true = web completa (public/bocetos/<id>/), se abre en una pestaña nueva. */
  aparte?: boolean;
  /** Captura de la tarjeta, casi cuadrada: 860 × 800. */
  image: string;
}

/**
 * Textos de la página y la ventana del Lab (LabPage, LabModal). El orden de
 * `sketches` es el de las tarjetas. Los bocetos del sitio viven en su propio
 * archivo (src/lab/) y se abren en la misma pestaña; los que son una web
 * completa (`aparte`) están en public/bocetos/ y se abren en una nueva.
 */
export const lab = {
  eyebrow: 'Bocetos',
  title: 'Slans Lab',
  intro:
    'Ideas y experimentos visuales de Slans Studio. Son bocetos de diseño para probar ideas, no sitios terminados: algunos pasan a producción y otros se quedan acá.',
  back: 'Volver al inicio',
  sketches: [
    {
      id: 'mitad',
      title: 'Mitad, cafetería',
      tag: 'Boceto',
      description: 'Elegís cuánto café querés con un deslizador y lo pedís para retirar.',
      route: asset('/bocetos/mitad/'),
      aparte: true,
      image: asset('/trabajos/slans-lab-mitad.webp'),
    },
    {
      id: 'la-larga',
      title: 'La Larga, restaurante',
      tag: 'Boceto',
      description: 'Recorrés la mesa plato por plato y reservás eligiendo dónde sentarte.',
      route: asset('/bocetos/la-larga/'),
      aparte: true,
      image: asset('/trabajos/slans-lab-la-larga.webp'),
    },
    {
      id: 'scroll-lateral',
      title: 'Portfolio de estilos',
      tag: 'Estilos',
      description:
        'Una tira horizontal de pantallas que se recorre con la rueda del mouse. Cada pantalla se anima recién cuando pasás por encima.',
      route: asset('/lab/scroll-lateral'),
      image: asset('/trabajos/slans-lab-estilos.webp'),
    },
  ] as LabSketch[],
};

/* ------------------------------------------------------------------ */
/* Navegación (después de projects, que la usa)                        */
/* ------------------------------------------------------------------ */

/**
 * Menú principal (header, menú móvil y footer). El orden es el de las
 * secciones en la página (así el ítem activo cambia bien al hacer scroll).
 * Cada target es el id de una sección. Proyectos aparece solo mientras haya
 * algún proyecto cargado.
 */
export const nav: NavItem[] = [
  { label: 'Quiénes somos', target: 'quienes-somos' },
  ...(projects.length > 0 ? [{ label: 'Proyectos', target: 'proyectos' }] : []),
  { label: 'Servicios', target: 'servicios' },
  { label: 'Proceso', target: 'proceso' },
  { label: 'Preguntas', target: 'preguntas' },
  { label: 'Contacto', target: 'contacto' },
];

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
      `Sí. ${brand.name} está pensado tanto para quienes están dando sus primeros pasos como para negocios que buscan seguir creciendo.`,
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

/**
 * Formulario de contacto por correo (ContactForm.tsx), dentro de la tarjeta
 * de Contacto. Envía a un servicio de formularios (Formspree o similar)
 * cuya URL sale de la variable de entorno VITE_CONTACT_ENDPOINT (ver
 * .env.example). Sin esa variable, arma un correo (mailto:) a contact.email.
 */
export const contactForm = {
  title: 'O escribinos por acá',
  requiredNote: 'Todos los campos son obligatorios, salvo los marcados como opcionales.',
  optional: 'opcional',
  services: ['Página web', 'Tienda Shopify', 'Campañas Meta Ads', 'Branding e identidad', 'Otra consulta'],
  messageMin: 10,
  messageMax: 1500,
  labels: {
    firstName: 'Nombre',
    lastName: 'Apellido',
    email: 'Correo electrónico',
    phone: 'Teléfono / WhatsApp',
    service: '¿Qué necesitás?',
    message: 'Mensaje',
    /** La casilla se lee así: consentStart + enlace (consentLink) a la política. */
    consentStart: 'Acepto la',
    consentLink: 'política de privacidad',
  },
  placeholders: {
    firstName: 'Tu nombre',
    lastName: 'Tu apellido',
    email: 'nombre@correo.com',
    phone: '+54 9 221 000 0000',
    service: 'Elegí una opción',
    message: 'Contanos sobre tu negocio y qué te gustaría lograr.',
  },
  errors: {
    firstName: 'Ingresá tu nombre',
    lastName: 'Ingresá tu apellido',
    emailEmpty: 'Ingresá tu correo',
    email: 'Ingresá un correo válido',
    phone: 'Ingresá un teléfono válido',
    service: 'Elegí una opción',
    messageEmpty: 'Escribí tu mensaje',
    messageShort: 'Contanos un poco más (mínimo 10 caracteres)',
    consent: 'Necesitamos que aceptes la política de privacidad',
  },
  submit: 'Enviar mensaje',
  sending: 'Enviando…',
  /** {nombre} se reemplaza por el nombre que escribió la persona. */
  success: '¡Gracias, {nombre}! Recibimos tu mensaje y te respondemos a la brevedad.',
  again: 'Enviar otro mensaje',
  /** Sin servicio configurado: se abrió el programa de correo de la persona. */
  mailtoTitle: 'Se abrió tu programa de correo',
  mailtoText: 'Dejamos el mensaje listo para que lo envíes desde ahí. Si no se abrió, escribinos a',
  mailtoBack: 'Volver al formulario',
  /** Error de red o del servicio: el texto se arma con enlaces a WhatsApp y al correo. */
  errorStart: 'No pudimos enviar tu mensaje. Probá de nuevo o escribinos por',
  errorOr: 'o a',
  /** Asunto del correo armado (mailto:); {servicio} se reemplaza. */
  mailtoSubject: 'Consulta desde la web: {servicio}',
  /** Asunto del aviso que manda Formspree (_subject). */
  endpointSubject: 'Nuevo mensaje desde la web de Slans',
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

/** Medición: Meta Pixel (conjunto de datos "Slans Studio - slansstudios.com"). Solo se carga si la persona acepta (CookieConsent). */
export const analytics = {
  metaPixelId: '1826948025087363',
  consentKey: 'slans-consent-medicion',
};
