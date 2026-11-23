# PROYECTO: SANS STUDIO — LANDING PAGE PREMIUM

## 0. CÓMO TRABAJAR (leer primero)

Leé este brief completo y respetalo. Trabajá en la carpeta actual (`landing`).

**Antes de escribir código:**
1. Inspeccioná la carpeta. Contiene un `DESIGN.md` (estilo Stripe) y un `lh.json` (resto de una prueba de Lighthouse, no es estructura del proyecto; no lo uses ni lo borres sin avisarme).
2. **Este brief tiene prioridad sobre `DESIGN.md`.** Usá `DESIGN.md` solo como referencia de estructura de componentes, espaciado y jerarquía. NO uses sus colores ni su tipografía: la paleta de este brief es la única válida.
3. Mostrame un plan breve (stack, estructura de carpetas, componentes y etapas) y esperá mi OK antes de construir.

**Herramientas ya instaladas (usalas con criterio, sin mezclar indicaciones contradictorias):**
- Para diseñar: `design-taste-frontend` como guía principal, con `frontend-design` e `impeccable` de apoyo.
- Para revisar: `web-design-guidelines` y `ui-ux-pro-max`.
- Para probar: Playwright (capturas), axe-core y Lighthouse.
- Si dos skills se contradicen, ganan este brief y la accesibilidad.
- No instales dependencias ni herramientas que no estén acá sin avisarme.

**Construí por etapas**, mostrando avance al terminar cada una:
1. Estructura, tokens de diseño (colores, tipografía, espaciado) y configuración.
2. Secciones y componentes.
3. Interacciones y animaciones.
4. Pruebas, correcciones y entrega (ver sección 11).

---

## 1. OBJETIVO GENERAL

Actuá como un desarrollador frontend senior, diseñador UI/UX y director de arte digital especializado en sitios web premium para estudios creativos y agencias digitales.

Necesito que diseñes y desarrolles desde cero una landing page moderna, minimalista, elegante y completamente responsive para mi emprendimiento llamado **SANS Studio**.

El eslogan oficial es:

**SANS. Más allá de lo digital.**

El objetivo es crear un prototipo visual de alta calidad, capaz de transmitir profesionalismo, creatividad, cercanía y confianza.

**IMPORTANTE:** Este proyecto es inicialmente un boceto de presentación. No necesita backend, base de datos, autenticación, pasarelas de pago, formularios funcionales ni servicios externos conectados. Sin embargo, debe verse y comportarse visualmente como una página web real, con navegación, interacciones y animaciones.

No quiero una plantilla genérica de agencia digital. Quiero una identidad visual propia, reconocible y con un acabado profesional.

---

## 2. SOBRE SANS STUDIO

SANS Studio es un emprendimiento personal de servicios digitales que busca ayudar a emprendedores, profesionales independientes y empresas a construir, desarrollar y fortalecer su presencia en internet.

Su propuesta combina tres áreas:

1. **Diseño y desarrollo web:** creación de landing pages, páginas institucionales y sitios web modernos.
2. **E-commerce con Shopify:** desarrollo y personalización de tiendas online preparadas para presentar y vender productos.
3. **Publicidad digital con Meta Ads:** planificación, configuración y gestión de campañas publicitarias en Instagram y Facebook.

La filosofía de SANS Studio es que una presencia digital efectiva requiere algo más que una página atractiva: necesita comunicación, estrategia, identidad y objetivos definidos.

### Público objetivo

- Emprendedores que quieren profesionalizar su marca.
- Pequeñas y medianas empresas que necesitan desarrollar su presencia digital.
- Negocios que quieren comenzar a vender por internet.
- Profesionales independientes y freelancers que sienten que sus proyectos están estancados.
- Empresas que necesitan implementar campañas publicitarias para aumentar su visibilidad o captar potenciales clientes.

### Propuesta de valor

SANS Studio debe comunicar tres diferenciales:

**Accesibilidad:** propuestas y presupuestos adaptados a las necesidades y posibilidades de cada proyecto.

**Atención directa:** comunicación cercana, personalizada y sin intermediarios.

**Disponibilidad y acompañamiento:** seguimiento del proyecto y disposición para resolver dudas durante el trabajo.

No hacer promesas absolutas de disponibilidad 24/7, resultados garantizados o precios inferiores a toda la competencia.

### Contexto del fundador

El emprendimiento nace de una formación que combina comunicación, estrategia y tecnología:

- Graduado en Comunicación Digital por la Universidad Nacional de La Plata (UNLP).
- Dos años de formación en Desarrollo Web en la Universidad Nacional del Comahue (UNCo).
- Actualmente estudiante de la Licenciatura en Comunicación con orientación en Planificación.

Estos antecedentes deben aparecer en la sección Sobre SANS para respaldar el enfoque interdisciplinario de la marca.

El nombre del fundador es un dato opcional: dejalo como campo vacío en la configuración (`founderName`) y mostralo solo si tiene valor. No inventes ningún nombre.

### Voz y tono

El tono debe ser profesional, pero humano y cercano. La voz es la de la marca SANS en plural ("diseñamos", "te ayudamos"), pero como se trata de un emprendimiento personal, no presentar falsamente una estructura con numerosos empleados, oficinas o departamentos. Está prohibido escribir "nuestro equipo", "nuestros especialistas", "nuestras oficinas" o frases similares que sugieran más personas de las que hay.

### Trabajos actuales

SANS Studio todavía está desarrollando sus primeros trabajos. **No incluyas ningún proyecto ni caso en la landing** ni lo presentes como finalizado, ni le atribuyas resultados que todavía no existen. Dejá en la configuración una lista vacía `projects` y un componente de "Proyectos" desactivado (flag `showProjects: false`) para poder activarlo más adelante.

---

## 3. DIRECCIÓN ARTÍSTICA Y DISEÑO

### Estilo general

Quiero una combinación de:

- Minimalismo premium.
- Diseño editorial moderno.
- Estética de estudio creativo independiente.
- Interfaz tecnológica sofisticada.
- Composición limpia y con abundante espacio negativo.

La experiencia debe sentirse refinada y actual, evitando elementos visuales innecesarios.

### Paleta cromática

Color principal de fondo: `#101014`

Color secundario de superficies: `#1B1B22`

Color para bordes y separadores: `#303039`

Texto principal: `#F7F7F8`

Texto secundario: `#A2A2B0`

Acento turquesa: `#65DDD7`

Acento púrpura: `#8971E8`

Utilizar preferentemente fondos negros o gris carbón, textos blancos y pequeños detalles turquesa o púrpura.

Los colores de acento deben aparecer estratégicamente en palabras, botones, líneas, iconos y microinteracciones.

Evitar grandes superficies de colores saturados o degradados excesivos. Los degradados, si existen, deben ser discretos.

**Reglas de contraste (ya verificadas, respetalas):**
- Texto principal sobre fondo: 17,7:1. Texto secundario sobre fondo: 7,5:1 (sobre superficies `#1B1B22`: 6,8:1). Correctos.
- Turquesa sobre fondo: 11,6:1. Correcto como texto, borde o icono.
- Púrpura sobre fondo: 5,1:1 (sobre superficies: 4,6:1, al límite). Usarlo solo en texto grande o de acento, bordes e iconos. No usarlo en texto pequeño sobre superficies `#1B1B22`.
- **Los botones con fondo turquesa llevan texto oscuro (`#101014`, 11,6:1).** Prohibido poner texto blanco sobre fondo púrpura (3,5:1, no cumple WCAG AA).
- Los bordes `#303039` (1,45:1) solo se usan como separadores decorativos. Cualquier borde que defina un control interactivo o un indicador de foco debe tener al menos 3:1 (usar turquesa).

### Tipografía

Titulares: **Plus Jakarta Sans** (pesos 700–800, interletrado levemente cerrado). Texto: **Manrope**. No usar Inter ni la fuente del sistema como identidad. Si proponés otra combinación, justificala en una línea. Instalá las fuentes con el proyecto (por ejemplo con `@fontsource`), sin cargarlas desde servicios externos, para mejorar rendimiento y privacidad.

Priorizar:
- Titulares grandes y contundentes.
- Excelente jerarquía visual.
- Interlineado cómodo.
- Párrafos breves.
- Buena legibilidad en dispositivos móviles.

### Identidad y logotipo

El logo definitivo todavía está en desarrollo. La idea futura es integrar mi firma manuscrita real a la identidad visual.

Mientras tanto, utilizar un wordmark tipográfico provisional con el texto:

**sans.**

Acompañarlo, cuando corresponda, con la palabra **STUDIO** en letras pequeñas y espaciadas.

No inventar una firma manuscrita ni representar una firma ficticia como si fuera la real.

Preparar el componente del logo (`Logo`) para que posteriormente pueda reemplazarse fácilmente por una imagen SVG o PNG de mi firma, con una única prop o constante de configuración. El logo debe tener texto alternativo accesible.

---

## 4. ESTRUCTURA COMPLETA DE LA LANDING PAGE

Quiero una página de desplazamiento vertical con las siguientes secciones, desarrolladas con alto nivel de detalle.

### SECCIÓN 1 — HEADER / NAVEGACIÓN

Crear una barra de navegación minimalista que permanezca visible al hacer scroll.

A la izquierda:
- Logotipo provisional sans.

Al centro o hacia la derecha:
- Inicio
- Servicios
- Sobre SANS
- Planes
- Preguntas frecuentes

En el extremo derecho:
- Botón destacado: **Hablemos**

El menú debe permitir navegar mediante scroll suave a cada sección. Cada sección debe tener `scroll-margin-top` suficiente para que el header fijo no tape su título.

En mobile, utilizar un menú hamburguesa con apertura y cierre animados de forma discreta. Debe cerrarse con la tecla Escape y devolver el foco al botón que lo abrió.

El header puede tener efecto de fondo translúcido con blur al hacer scroll, manteniendo contraste suficiente del texto.

### SECCIÓN 2 — HERO PRINCIPAL

Esta es la sección más importante de toda la landing.

Debe ocupar gran parte de la primera pantalla y generar una excelente primera impresión.

Agregar un pequeño texto superior:

**ESTUDIO DIGITAL INDEPENDIENTE**

Título principal sugerido:

**Tu próximo nivel empieza acá.**

Destacar únicamente una palabra o fragmento del título con el acento turquesa.

Subtítulo:

**Diseñamos experiencias digitales y estrategias de comunicación para que tu negocio deje de ser una idea más y empiece a destacarse.**

Botones:

- Principal: **Hablemos de tu proyecto**
- Secundario: **Explorar servicios**

Incluir un elemento visual original, abstracto y minimalista que represente conexión entre diseño, estrategia y tecnología.

Puede ser una composición geométrica o una visualización abstracta creada mediante CSS o SVG, marcada como decorativa (`aria-hidden`) y sin animaciones permanentes.

Evitar fotografías de personas genéricas, notebooks de stock o ilustraciones corporativas repetitivas.

Agregar una pequeña indicación visual para continuar desplazándose.

### SECCIÓN 3 — PRESENTACIÓN DE SERVICIOS

Encabezado:

**Soluciones digitales que impulsan ideas.**

Texto introductorio:

**Cada proyecto necesita algo distinto. En SANS combinamos creatividad, tecnología y estrategia para encontrar el camino adecuado para tu marca.**

Crear tres tarjetas principales de servicios:

**01 — Desarrollo web**

Diseñamos landing pages y sitios web modernos, personalizados y adaptados a todos los dispositivos. Experiencias que presentan tu marca con claridad y profesionalismo.

Etiquetas: Landing Pages / Diseño Responsive / Sitios Web

**02 — Tiendas online**

Creamos experiencias de compra con Shopify para que puedas mostrar tus productos, construir tu identidad comercial y comenzar a vender online.

Etiquetas: Shopify / E-commerce / Diseño de tiendas

**03 — Publicidad digital**

Planificamos y desarrollamos campañas publicitarias en Meta para conectar tu negocio con su audiencia y potenciar su presencia en Instagram y Facebook.

Etiquetas: Meta Ads / Instagram / Facebook

Cada tarjeta debe tener:
- Numeración.
- Icono minimalista.
- Título.
- Descripción.
- Etiquetas.
- Efecto hover discreto.
- Separadores finos y bordes elegantes.

Las tres tarjetas deben tener un diseño consistente, sin parecer tarjetas de una plantilla convencional.

### SECCIÓN 4 — SOBRE SANS

Título:

**Detrás de cada proyecto hay una idea. Detrás de SANS, una forma de pensarla.**

Desarrollar una sección donde se explique que SANS Studio nace de la combinación entre comunicación digital, desarrollo web y planificación estratégica.

Transmitir que no se trata simplemente de construir páginas, sino de comprender qué necesita comunicar y conseguir cada negocio.

Incorporar la información académica del fundador de manera elegante, sin convertir toda la sección en un currículum.

Presentar tres áreas de conocimiento visualmente:

- Comunicación Digital — UNLP.
- Desarrollo Web — UNCo.
- Comunicación y Planificación — UNLP (formación en curso).

No colocar retratos inventados del fundador.

Reservar un espacio opcional para incorporar una fotografía real más adelante, pero sin dejar un bloque vacío visualmente incómodo (si no hay foto configurada, la composición debe verse completa sin ese espacio).

Agregar una frase destacada:

**La tecnología construye. La comunicación conecta. La estrategia hace que todo tenga sentido.**

### SECCIÓN 5 — BENEFICIOS Y DIFERENCIALES

Título:

**Tu proyecto merece algo más que una solución genérica.**

Desarrollar tres beneficios principales:

**01. Una propuesta a tu medida**

Cada negocio tiene necesidades y presupuestos diferentes. Buscamos soluciones acordes con tus objetivos y tu etapa de crecimiento.

**02. Comunicación sin intermediarios**

Trabajás directamente con la persona responsable de desarrollar tu proyecto, con un diálogo claro desde el comienzo.

**03. Acompañamiento real**

Desde las primeras ideas hasta la entrega, priorizamos una comunicación cercana y el seguimiento del proceso.

Visualmente esta sección debe ser simple, con tipografía fuerte, números grandes, líneas y pequeños acentos de color.

No utilizar estadísticas inventadas como "100+ clientes" o "300% de crecimiento".

### SECCIÓN 6 — CÓMO TRABAJAMOS

Título:

**De tu idea a una presencia digital con propósito.**

Crear una secuencia de cuatro etapas:

**01 — Conversemos**

Nos contás sobre tu negocio, qué necesitás y cuáles son tus objetivos.

**02 — Planifiquemos**

Definimos el enfoque, las herramientas y una propuesta adaptada a tu proyecto.

**03 — Hagámoslo realidad**

Desarrollamos el diseño, la web o la estrategia publicitaria de acuerdo con el servicio contratado.

**04 — Demos el siguiente paso**

Revisamos el resultado, realizamos los ajustes acordados y preparamos la entrega o puesta en marcha.

La secuencia puede representarse mediante una línea de tiempo horizontal en escritorio y vertical en mobile.

Incluir animaciones de aparición extremadamente discretas.

### SECCIÓN 7 — PLANES Y PRECIOS

Título:

**Una solución para cada etapa de tu negocio.**

No tengo precios definitivos, así que no quiero inventar valores monetarios.

Diseñar tres tarjetas orientativas de paquetes de servicios:

**PLAN PRESENCIA**

Para emprendedores y profesionales que necesitan comenzar a construir su presencia digital.

Incluir:
- Landing page personalizada.
- Diseño responsive.
- Secciones adaptadas al negocio.
- Botón de contacto.
- Propuesta personalizada.

Botón: **Consultar este plan**

**PLAN E-COMMERCE**

Para negocios que quieren dar el paso hacia las ventas online.

Incluir:
- Desarrollo de tienda en Shopify.
- Personalización visual.
- Organización de categorías y productos.
- Adaptación a dispositivos móviles.
- Configuración inicial según el alcance acordado.

Botón: **Consultar este plan**

**PLAN IMPULSO**

Para marcas que necesitan desarrollar su presencia a través de publicidad digital.

Incluir:
- Análisis inicial del negocio.
- Propuesta de campañas Meta Ads.
- Definición de públicos.
- Configuración de campañas.
- Seguimiento según el servicio contratado.

Botón: **Consultar este plan**

En las tres tarjetas mostrar:

**Presupuesto personalizado**

Aclarar que los servicios incluidos son orientativos y que el alcance definitivo se establece con cada cliente.

El diseño debe permitir editar fácilmente planes, descripciones y valores en el futuro (todo vive en la configuración central, con un campo `price` opcional por plan que, si está vacío, muestra "Presupuesto personalizado").

No crear descuentos ficticios, promociones urgentes ni afirmaciones engañosas de resultados.

### SECCIÓN 8 — PREGUNTAS FRECUENTES

Título:

**Antes de empezar, resolvamos tus dudas.**

Crear un componente de acordeón visualmente elegante con preguntas y respuestas.

Preguntas:

**¿Necesito tener una marca o identidad visual definida?**

No necesariamente. Podemos conversar sobre el estado actual de tu negocio y evaluar qué elementos necesitás para empezar.

**¿Puedo contratar solamente una página web?**

Sí. Los servicios se pueden adaptar a las necesidades de cada proyecto, sin necesidad de contratar todo en conjunto.

**¿Trabajan con emprendimientos pequeños?**

Sí. SANS está pensado tanto para quienes están dando sus primeros pasos como para negocios que buscan seguir creciendo.

**¿Cuánto cuesta desarrollar una web o una tienda?**

Depende del tipo de proyecto, sus funcionalidades y su alcance. Por eso preparamos presupuestos personalizados.

**¿Cómo puedo solicitar un presupuesto?**

Podés escribirnos por WhatsApp, contarnos brevemente tu idea y conversar sobre los próximos pasos.

**¿Las campañas publicitarias incluyen el presupuesto para anuncios?**

El presupuesto destinado a los anuncios se define por separado de los honorarios de gestión, de acuerdo con la propuesta acordada.

**¿Cuánto demora un proyecto?**

El plazo depende de su complejidad y de los materiales necesarios. Se acuerda una estimación durante la planificación inicial.

El acordeón debe permitir expandir y contraer preguntas con una transición suave. Cada pregunta es un botón con `aria-expanded` y `aria-controls`, operable con Enter y Espacio.

### SECCIÓN 9 — CONTACTO Y CTA FINAL

Crear una sección visualmente fuerte, muy minimalista y orientada a conversión.

Título principal:

**Un buen proyecto empieza con una conversación.**

Texto secundario:

**Contanos qué tenés en mente. En SANS te ayudamos a encontrar el siguiente paso para tu negocio.**

Botón principal de gran tamaño:

**Hablemos por WhatsApp**

Agregar un pequeño texto complementario:

**Sin formularios complicados. Una conversación directa para empezar.**

Esta sección debe tener una composición atractiva con un detalle visual turquesa o púrpura, sin romper el minimalismo de toda la web.

### SECCIÓN 10 — FOOTER

Fondo negro o gris carbón.

Incluir:

- Wordmark SANS Studio.
- Eslogan: Más allá de lo digital.
- Navegación interna.
- Servicios principales.
- Contacto por WhatsApp.
- Copyright con año dinámico.

Agregar una línea final con el texto:

**Diseño, comunicación y estrategia.**

No inventar direcciones físicas, correos electrónicos, cuentas de redes sociales ni datos de contacto que todavía no proporcioné.

---

## 5. EXPERIENCIA DE USUARIO Y ANIMACIONES

Quiero animaciones sutiles, nunca excesivas.

Implementar:

- Scroll suave entre secciones.
- Apariciones progresivas muy discretas al entrar en pantalla.
- Hover elegante en botones.
- Cambios suaves de bordes y fondos en tarjetas.
- Transiciones en el menú mobile.
- Efectos visuales leves en elementos geométricos.
- Animación controlada en el acordeón FAQ.

Respetar `prefers-reduced-motion`: con esa preferencia activa, eliminar el scroll suave y las animaciones de aparición, y que todo el contenido sea visible desde el inicio.

No utilizar:
- Animaciones exageradas.
- Elementos que se muevan permanentemente sin necesidad.
- Cursores personalizados invasivos.
- Efectos de parallax intensos.
- Scroll hijacking.
- Grandes animaciones que dificulten la lectura.

La navegación y los contenidos deben priorizar la facilidad de uso.

---

## 6. DISEÑO RESPONSIVE

La página debe verse excelente en:

- Computadoras de escritorio.
- Notebooks.
- Tablets.
- Celulares Android.
- iPhone.

Diseñar con enfoque mobile-first.

Cuidar especialmente:
- Tamaños de títulos.
- Padding horizontal.
- Espaciado entre secciones.
- Distribución de tarjetas.
- Menú de navegación.
- Botones fáciles de presionar (mínimo 44 × 44 px en mobile; nunca menos de 24 × 24 px).
- Sección de planes.
- Legibilidad de los textos.

No permitir desbordamiento horizontal. Los textos y títulos deben ajustarse correctamente a diferentes anchos de pantalla, y la página debe seguir siendo usable con zoom al 200 %.

---

## 7. WHATSAPP Y FUNCIONALIDADES SIMULADAS

La conversión principal de la página es que el visitante contacte al emprendimiento mediante WhatsApp.

Como todavía no proporcioné mi número, crear una configuración centralizada con una constante editable para el número de WhatsApp, vacía por ahora, en `src/config/site.ts` (junto con textos comerciales, planes, enlaces y los flags `showProjects` y `founderName`).

Preparar la estructura para utilizar posteriormente un enlace de la forma:

`https://wa.me/NUMERO_INTERNACIONAL?text=MENSAJE_CODIFICADO`

El mensaje predeterminado puede ser:

"Hola, vengo de la web de SANS Studio y me gustaría consultar por un proyecto."

Mientras no exista un número real configurado, los botones deben mostrar una respuesta de demostración elegante, por ejemplo un pequeño modal que indique que el contacto se configurará próximamente. El modal debe ser accesible: `role="dialog"`, foco atrapado dentro, cierre con Escape y devolución del foco.

No utilizar números falsos.

Personalizar el mensaje cuando el usuario seleccione un plan específico.

Los enlaces externos deben abrirse con `rel="noopener noreferrer"`.

Los enlaces internos, menú, acordeón y modal sí deben funcionar porque son interacciones frontend que no requieren backend.

---

## 8. TECNOLOGÍAS

Trabajá en el entorno actual de Claude Code.

Primero inspeccioná los archivos existentes del proyecto y comprobá si hay una estructura inicial (ver sección 0 sobre `DESIGN.md` y `lh.json`).

Si el proyecto no tiene estructura de aplicación, utilizá preferentemente:

- React.
- Vite.
- TypeScript.
- Tailwind CSS.
- Lucide React para iconos.
- CSS para animaciones y efectos visuales.

Priorizá una implementación liviana y mantenible.

No incorporar librerías grandes si el mismo resultado se puede conseguir de manera sencilla con CSS.

Crear componentes reutilizables para header, hero, servicios, beneficios, proceso, planes, preguntas frecuentes, contacto y footer.

Centralizar los textos comerciales, planes y enlaces de contacto en una configuración fácil de modificar.

Estructurar el código para que sea posible reemplazar posteriormente el wordmark por mi firma real.

---

## 9. CRITERIOS DE CALIDAD Y ACCESIBILIDAD (WCAG 2.2 AA)

La landing debe tener:

- Semántica HTML correcta (`header`, `nav`, `main`, `section` con encabezados, `footer`; un solo `h1`; jerarquía de títulos ordenada).
- Contraste adecuado de colores (ver reglas de la sección 3).
- Navegación accesible por teclado en todo el sitio.
- Enlace "Saltar al contenido" al comienzo de la página.
- Estados de foco visibles (turquesa, con contraste mínimo 3:1) y **que el header fijo nunca tape el elemento enfocado**.
- Botones con etiquetas descriptivas.
- Tamaño mínimo de objetivos táctiles según la sección 6.
- Atributo `lang="es-AR"` en el documento.
- Imágenes optimizadas si se utilizan, con texto alternativo (o vacío si son decorativas).
- Buen rendimiento.
- Metadata básica para SEO.
- Título de página: "SANS Studio | Más allá de lo digital".
- Descripción SEO de los servicios ofrecidos.
- Etiquetas Open Graph y Twitter básicas.
- Favicon provisional en SVG acorde a la identidad (basado en "sans.").
- Correcta visualización en todos los dispositivos.

No utilizar Lorem Ipsum.

Escribir todos los contenidos en español de Argentina, con un tono natural, cercano y profesional.

No utilizar frases de marketing exageradas, lenguaje corporativo vacío o afirmaciones de resultados no comprobados.

No inventar testimonios, reseñas, certificaciones, clientes, colaboraciones ni casos de éxito.

La credibilidad debe construirse a través de un buen diseño, una propuesta clara y la formación real del fundador.

---

## 10. RESULTADO FINAL ESPERADO

Quiero que el resultado parezca el sitio web oficial de un estudio digital contemporáneo y no un simple ejercicio de desarrollo.

El diseño debe transmitir:

**Minimalismo + profesionalismo + tecnología + creatividad + cercanía.**

El visitante debería poder comprender rápidamente:

1. Qué es SANS Studio.
2. Qué servicios ofrece.
3. A quién ayuda.
4. Por qué puede ser una buena alternativa.
5. Cómo comenzar una conversación.

---

## 11. VERIFICACIÓN Y ENTREGA

Antes de darme la entrega por terminada:

1. **Compilación:** el proyecto debe instalar y compilar sin errores ni advertencias relevantes (`npm install`, `npm run build`, `npm run dev`).
2. **Capturas con Playwright** de la página completa a 360, 390, 768 y 1280 px de ancho. Revisalas, corregí lo que se vea mal (desbordes, textos cortados, espaciados) y mostrame las capturas finales.
3. **Accesibilidad:** corré axe-core sobre la página (incluido el menú móvil abierto, el acordeón expandido y el modal abierto). Resolvé todas las violaciones. Sé honesto: axe detecta solo una parte de los problemas, así que además comprobá a mano el recorrido completo con teclado (Tab, Shift+Tab, Enter, Espacio, Escape).
4. **Lighthouse** (móvil y escritorio): objetivo de accesibilidad 100 y rendimiento de al menos 90. Si algo no llega, explicá por qué.
5. **Revisión de diseño:** pasá `web-design-guidelines` sobre el código y corregí lo que corresponda.
6. **Reporte final breve** con: qué se hizo, qué mediciones dieron, qué quedó pendiente o con limitaciones, cómo iniciar el proyecto, y dónde modificar el contenido, el logo, el número de WhatsApp, los planes y el nombre del fundador.

No te limites a proporcionar fragmentos aislados: creá los archivos necesarios y desarrollá una implementación completa.

Tomá decisiones profesionales de diseño cuando algún detalle no esté definido, siempre manteniendo la identidad de SANS Studio.

**Prioridad máxima: excelente calidad visual, identidad propia, claridad comercial, accesibilidad y experiencia de usuario.**
