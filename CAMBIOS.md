# CAMBIOS: rama `mejoras-landing` (Fases 0 a 2)

Fecha: 22 de noviembre de 2026. Todo el contenido editable sigue en `src/config/site.ts`.

## Antes de empezar

- La carpeta **no era un repositorio git**. Hice `git init` y un commit base en `main`
  ("Estado inicial…") con el proyecto tal como estaba, y después creé la rama
  `mejoras-landing`. Agregué un `.gitignore` (node_modules, dist, *.tsbuildinfo).
- No hice push, ni merge, ni borré archivos. Lo que salió del render se **movió** a `_archivo/`.

## Qué cambió, por bloque

### Bloque 1. Contacto real
- WhatsApp `5492996567894` en `contact.whatsappNumber`. Todos los botones son enlaces
  `https://wa.me/5492996567894?text=…`, con el mensaje codificado.
- Mensajes: el general ("Hola, quiero consultar por un proyecto.") y uno por servicio:
  web, tienda online y publicidad en Meta.
- Contacto:
  - el botón principal pasa a `primary` (lleno);
  - correo `Neonstudio@gmail.com` con un botón **"Copiar correo"**: "Copiado" se
    anuncia en una región `aria-live`, y si el portapapeles falla se selecciona el texto;
  - Instagram como "Instagram · próximamente", no clickeable, con `aria-disabled`;
  - "La Plata, Argentina";
  - se mantiene "Sin formularios complicados".
- Instagram (`contact.instagramUrl = ''`): cuando cargues la URL, pasa solo a ser un enlace.
- Footer:
  - columna Contacto con WhatsApp, correo (`mailto:`), Instagram y ubicación;
  - "Servicios" enlaza a cada tarjeta (`#servicio-web`, `#servicio-ecommerce`,
    `#servicio-publicidad`) en lugar de tres enlaces a la misma ancla.
- Política de privacidad:
  - `legal.ownerName` = Santiago Lucero; `address` = La Plata, Argentina;
    `email` = neoncontact@gmail.com;
  - `taxId` y `hostingProvider` quedan vacíos y no se imprimen (verificado: sin etiquetas
    vacías ni "undefined");
  - Neuquén reemplazado por La Plata;
  - fecha de actualización: 2026-11-22.
- Se eliminó `whatsappPendingNote`. Si el número se vuelve a vaciar, la nota usa un texto
  neutro, y el diálogo de "contacto pendiente" sigue en el código, pero hoy no aparece
  (0 botones de aviso con el número cargado).
- Marca visible: **sans** (`brand.name`), también en `<title>` y en la página de privacidad.

### Bloque 2. Hero inmersivo
- `min-height: 100svh`.
- Fondo: el visual orbital agrandado, con resplandor violeta y degradados **estáticos**.
  Un velo garantiza la lectura del texto.
- Escritorio:
  - titular grande (Plus Jakarta 300) abajo a la izquierda;
  - párrafo arriba a la derecha;
  - pastillas Web / Ecommerce / Publicidad arriba a la izquierda, como enlaces a cada tarjeta.
- Los tres nodos del visual llevan el rótulo de un servicio. El rótulo gira al revés que
  su órbita, así el texto queda derecho. Es solo CSS, solo `transform`.
- Parallax mínimo: solo con mouse, sin "reducir movimiento" y con `--hero-parallax` > 0.
- `useHeroMotion` y el botón de pausa se mantienen; el botón está oculto hasta recibir el foco.
- Móvil: medido a 375×812, los CTAs terminan en 592 px, sin scroll. Las pastillas quedan
  en una fila debajo.
- El aviso de pausa pasó del footer al hero: debajo de las pastillas en escritorio y al
  final del hero en móvil.
- `<title>`, meta description, Open Graph y Twitter dicen lo mismo que el hero (solo texto).
  `og:image` no se tocó.

### Bloque 3. Servicios absorbe a Planes
- Una sola sección "Servicios" con tres tarjetas: **Web**, **Ecommerce** y **Publicidad**.
  Cada una tiene:
  - "Qué recibís", en 3 líneas, tomado de los antiguos planes y servicios;
  - "Para quién es";
  - "Entrega orientativa: en general una semana o menos, según el plan.";
  - "Precio: presupuesto a medida.";
  - un CTA propio a WhatsApp con su mensaje.
- Franja de compromisos: "Respondemos todos los días." y "Ajustes sin compromiso.". Nada más.
- `Plans.tsx`, `Benefits.tsx` y `CountUp.tsx` (el conteo sobre ordinales) salieron del
  render y se movieron a `_archivo/componentes/`. Sus datos y tipos se quitaron de `site.ts`.
- Campo `priceFrom` en el tipo `Service`, vacío y sin render.

### Bloque 4. Cómo trabajamos
- Cada paso tiene "Qué hacemos" y "Qué necesitamos de vos", sin plazos.
- Se mantienen el diseño y la línea que se dibuja con el scroll.

### Bloque 5. Quiénes somos
- Título: "sans, un estudio independiente de La Plata."
- Firma manuscrita (la "S.") en grande, con el nombre "sans" debajo. Es una variante nueva,
  `public/brand/logo-signature.webp` (500×640, 25 KB), generada con `npm run logos`
  desde `assets-origen/`.
- Sin foto, sin hueco y sin nombre del fundador.
- La tríada tecnología / comunicación / estrategia queda solo en los pilares (se quitó la cita).
- El párrafo de freelancers salió: ya existe la pregunta en las FAQ.
- `showProjects = false`. Para activarlo:
  1. cargar el proyecto en `projects`;
  2. poner `showProjects = true`.
  La sección y el ítem "Proyectos" del menú aparecen solos. Hay un ejemplo comentado en `site.ts`.

### Bloque 6. FAQ
- Costo y plazo con los textos que pasaste.
- Revisé el resto: no quedan menciones a Neuquén, planes ni beneficios.
- No agregué preguntas nuevas.

### Bloque 7. Navegación y detalles
- Menú: Servicios, Proceso, Quiénes somos, Preguntas, Contacto. Los ids coinciden.
- El ítem activo cambia bien al hacer scroll. Verificado con clic en cada ítem: los cinco
  se marcan, Contacto incluido.
- Logo del header: de 40 a 48 px, en escritorio y en móvil. El símbolo se regeneró a 96 px
  de alto (2x).
- Tarjetas sin inclinación 3D: se quitó `useTilt` y `--fx-tilt`. Quedan la elevación y el brillo.
- Serif de acento: probada y **se queda**. Detalle y forma de revertirla más abajo.
- `respaldo-paleta/`, `lh.json` y `DESIGN.md` se movieron a `_archivo/`. Se actualizó la
  referencia en `src/styles/index.css`.

## Decisiones que tomé solo

1. **git init + commit base.** El proyecto no tenía git, y la rama necesita un punto de partida.
2. **Orden de las secciones.** Pasó a Hero → Servicios → Proceso → Quiénes somos →
   (Proyectos) → Preguntas → Contacto, para que coincida con el menú y el ítem activo sea
   coherente.
3. **"Demos el siguiente paso".**
   - Como título del paso 4 no encajaba con "te respondemos hoy" (ese paso es la entrega).
     El paso 4 pasó a "Revisemos y entreguemos".
   - La frase "Contanos qué querés lograr y te respondemos hoy." quedó como cierre debajo
     de la línea de tiempo, con un botón a WhatsApp.
   - Si la preferís como título del paso 4, se cambia en `processSteps[3].title`.
4. **"data-fx apagado".**
   - No existe un nivel "apagado": los niveles son bajo, medio y alto. Tomé **"bajo"** como
     apagado para el parallax (`--hero-parallax: 0px`).
   - "Reducir movimiento" también lo apaga.
5. **Slogan del footer.** El viejo "Más allá de lo digital." pasó a ser el slogan nuevo,
   en `brand.slogan`.
6. **Rótulos de los nodos en móvil.**
   - Ocultos por debajo de 768 px: se cruzaban con el texto, y los servicios ya están en
     las pastillas.
   - En móvil el visual queda más tenue y arriba, detrás del titular.
7. **Ícono de Instagram.** lucide v1 ya no trae íconos de marcas, así que es un SVG simple propio.
8. **Fila "Redes".** En Contacto el rótulo es "Redes", para no repetir "Instagram / Instagram".
9. **Ítem activo del menú.** Ahora se marca la última sección que cruza la franja superior,
   no la primera. Con el criterio anterior, Contacto nunca se marcaba.
10. **`og:image:alt`.** Decía el slogan viejo. Lo cambié a una descripción del logo.
    La imagen y la ruta no se tocaron.
11. **Mensaje de WhatsApp de la política.** Pasó a "Hola, quiero hacer una consulta sobre
    mis datos personales." (sin el nombre viejo).
12. **`BRIEF.md`.** No se tocó: todavía menciona `DESIGN.md` en la raíz, que ahora está
    en `_archivo/`.

## Pendiente (no lo inventé)

- **Política de privacidad:** CUIT (`legal.taxId`) y proveedor de hosting
  (`legal.hostingProvider`).
- **FAQ:** propiedad del sitio, posventa y forma de pago. No agregué esas preguntas.
- **Instagram:** usuario o URL (`contact.instagramUrl`).
- **Proyecto Tecnoherramientas:** cuando esté publicado, cargarlo y activar `showProjects`.
- **Dominio y SEO técnico:** `og:image` absoluta, canonical, sitemap, JSON-LD y prerenderizado.
- **Analítica:** a investigar. Si se suma, hay que actualizar las secciones 02 y 05 de la
  política.
- **A revisar:** el correo general es `Neonstudio@gmail.com` y el de privacidad es
  `neoncontact@gmail.com`. Los cargué tal cual me los pasaste.

## Serif de acento: qué hice y cómo revertirla

- Dependencia nueva: `@fontsource/fraunces` (estática).
- Se importa **solo** `latin-300-italic.css`: Fraunces 300 cursiva, subconjunto latino,
  **22,8 KB** en woff2, con `font-display: swap`. Solo la carga la landing; la página de
  privacidad no.
- Se usa únicamente en "Con identidad propia." del hero (clase `.hero-accent`).

Para volver a la sans:
1. En `src/main.tsx`, borrar la línea `import '@fontsource/fraunces/latin-300-italic.css';`.
2. En `src/styles/index.css`:
   - borrar `--font-serif` del bloque `@theme`;
   - en `.hero-accent`, borrar `font-family`, `font-style` y `font-size`.
3. `npm uninstall @fontsource/fraunces`.

## Verificación

- `npm run typecheck`: sin errores.
- `npm run build`: sin errores ni advertencias. Genera `dist/index.html` y
  `dist/privacidad/index.html`.
- **Capturas** a 1280, 1024 y 390 px (hero y página completa), con Playwright y Chrome
  headless, en `_archivo/capturas-mejoras-landing/`.
- **Scroll horizontal:** ninguno, ni en la landing ni en la política, en los tres anchos.
- **axe (WCAG 2.0–2.2 A/AA y best practices):** 0 violaciones en la landing y en la
  política, en los tres anchos.
- **Interacciones:**
  - "Copiar correo" deja `Neonstudio@gmail.com` en el portapapeles y anuncia "Copiado";
  - Instagram no es enfocable;
  - el botón de pausa se alcanza con Tab, se ve (44 px de alto) y Enter pausa el visual;
  - las pastillas del hero llevan a cada tarjeta.
- **Enlaces de WhatsApp:** 10 enlaces `wa.me` con los 5 mensajes esperados.
- Las mediciones de rendimiento quedan para la PC de escritorio: en la netbook no son
  representativas.

---

# Ronda 3 (23 de noviembre de 2026): hero sobrio, marca "SANS Studio" y copy

- **Hero:**
  - Sin eyebrow, sin aviso de pausa, sin pastillas y sin rótulos en los nodos.
  - El H1 queda en Plus Jakarta, con "Con identidad propia." en violeta.
  - Subtítulo: "Creamos landing pages, tiendas Shopify y campañas en Instagram y Facebook."
  - Escritorio: la órbita está en una columna lateral de 26rem como máximo, con opacidad
    0,55 (`--hero-opacity`) y velocidad 0,6. Sin destellos, sin parallax y con el
    resplandor fijo.
  - El botón "Pausar animación" está siempre visible (`aria-pressed`). Con movimiento
    reducido, la órbita arranca pausada.
  - Celular y tablet (menos de 1024 px): la órbita es compacta (240 px), estática y va
    debajo de los CTAs, sin botón.
- **Fraunces eliminada:** se quitó el import de `main.tsx`, `--font-serif` y la dependencia
  (`npm uninstall`). La sección "Serif de acento" de más arriba ya no aplica.
- **Marca:**
  - `brand.name` y `logoAlt` pasan a "SANS Studio" (title, OG, Twitter, `seo`, footer y
    política).
  - Header (landing y política): la firma, decorativa, más "SANS Studio" en texto, que es
    el nombre accesible del enlace.
- **Quiénes somos:**
  - H2 "Quiénes somos", con el texto nuevo.
  - Va `logo-vertical.webp` (alt "SANS Studio"), regenerado a 480 px de alto (`npm run logos`).
  - `logo-signature.webp` quedó sin uso: se movió a `_archivo/brand/`.
- **Servicios:**
  - Intro corta.
  - Descripciones de una línea que no repiten "Qué recibís".
  - Se quitaron de las tarjetas las filas de entrega y precio, y la nota de alcance.
- **FAQ:**
  - Costo y plazo responden "según alcance", sin "una semana".
  - Se quitó la pregunta de freelancers.
- **Contacto:**
  - Sin "Sin formularios complicados".
  - La fila de Instagram (en Contacto y en el footer) solo aparece si `contact.instagramUrl`
    tiene una URL.

# Ronda 4 (23 de noviembre de 2026): logos del header y órbita de una sola vez

- **Header** (landing y política):
  - escritorio (desde 768 px): `logo-horizontal.webp` a 44 px de alto;
  - celular: solo la firma, `logo-symbol.webp`, a 40 px;
  - se quitó el texto "SANS Studio": el nombre del enlace al inicio es el alt "SANS Studio".
- **Órbita del hero:**
  - Sin botón ni aviso de pausa.
  - Cada capa gira una sola vez al cargar, durante 4 s (`--hero-duration`), y queda quieta
    en su posición final. Es igual en escritorio y en celular, solo CSS, sin depender del
    hover ni del mouse.
  - Con "reducir movimiento" no se anima.
- **Archivo:** `useHeroMotion.ts` quedó sin uso y se movió a `_archivo/hooks/`.
- **Política:** ya no se guarda nada en `localStorage`, así que se actualizó la sección 05 y
  la fecha (2026-11-23).

# Ronda 5 (23 de noviembre de 2026): órbita en bucle, pausable desde la propia órbita

- Vuelve el bucle continuo y suave (vueltas de 48, 64, 80 y 110 s, solo `transform`). Es igual
  en escritorio y en celular, arranca solo y no depende del hover. Reemplaza la animación
  única de 4 s de la ronda 4.
- La órbita es un `<button>` nativo sin texto ni ícono:
  - clic, toque, Enter o Espacio pausan y reanudan;
  - el nombre accesible cambia entre "Pausar animación" y "Reanudar animación";
  - tiene anillo de foco solo con teclado (`:focus-visible`) y cursor de puntero con mouse;
  - no hay botón aparte ni aviso de pausa.
- Pausa automática con la pestaña oculta o la órbita fuera de pantalla. Al volver sigue desde
  la misma posición (`animation-play-state`), salvo que la persona la haya pausado.
- Con "reducir movimiento" arranca quieta; se puede reanudar tocándola.
- La pausa no se guarda en el navegador (dura hasta recargar), así que la política de
  privacidad sigue siendo correcta: no se usa `localStorage`.
- Lógica nueva en `src/hooks/useOrbitMotion.ts`. El `useHeroMotion.ts` archivado no se usa.

---

# Hero con firma 3D (rama `hero-firma`, 23 de noviembre de 2026)

Sale de `mejoras-landing` (commit "Estado previo al hero con firma", que guarda las rondas 3 a 5
que estaban sin commitear). Boceto: `assets-origen/nuevo_inicio.pdf`.

## Qué cambió, por bloque

### Bloque 0. Archivos dentro del proyecto
- Copiados (no movidos) desde Downloads a `assets-origen/motion/`: `banner.html`, `firma.svg`,
  `Implementacion.txt`. Son la fuente de verdad; no se modificaron.
- El boceto estaba como `assets-origen/nuevo inicio.pdf` (con espacio). Lo copié como
  `nuevo_inicio.pdf`; el original queda.
- `.playwright-mcp/` (salida temporal de las capturas) al `.gitignore`.

### Bloque 1. Firma 3D nativa, sin iframe
- `src/components/HeroSignature.tsx`: reproduce `banner.html` en React. Misma perspectiva
  (1000 px), misma pose inicial, el mismo fundido (mask) de izquierda a derecha, 18 capas de
  borde a −1…−18 px y la cara a +1 px. Fórmulas del bucle copiadas tal cual (ángulos, fase,
  inercia 0.045).
- **Rendimiento:** la cadena de `filter` de cada capa se reemplazó por color directo: cada capa
  es la firma como `mask` con `background-color`. Medí el original en Chrome (captura del
  `banner.html` renderizado): borde `rgb(101,50,172)` = `#6532ac`, cara `rgb(20,20,20)` =
  `#141414`. Mi versión da `rgb(99/101,49/50,170/172)` y `rgb(20,20,20)`: sin diferencia a ojo.
  Queda un solo `filter`: el `drop-shadow` del reflejo claro de la cara.
- En pantallas táctiles o de menos de 768 px: 8 capas, repartidas en la misma profundidad
  de 18 px (se sigue viendo el volumen; ver capturas de 390 y 375).
- Accesibilidad: contenedor `role="img"` con `aria-label="Firma de SANS Studio"`, capas con
  `aria-hidden`, sin eventos de puntero. Los CTAs quedan clickeables (verificado con
  `elementFromPoint`).
- Movimiento (`src/hooks/useSignatureMotion.ts`, adaptado de `useHeroMotion`):
  - el parallax escucha el puntero en todo el hero;
  - pausa fuera de pantalla y con la pestaña oculta; al volver sigue desde la misma pose;
  - botón "Pausar animación" / "Reanudar animación" (`sr-only-focusable`, `aria-pressed`,
    44 px de alto); Escape también pausa (salvo con el modal o el menú abiertos);
  - con "reducir movimiento" o `data-fx="bajo"`: pose fija del CSS y sin botón de pausa.

### Bloque 2. Hero según el boceto
- Fondo `#000`; en los últimos 120 px un degradado a `--color-bg`. Revisado: sin costura
  (captura `hero-costura.png`).
- Etiqueta "SANS STUDIO" arriba y centrada (violeta, espaciado 0.3 em), debajo del header.
- Titular Plus Jakarta 400, 3,8 vw (de 2,5 a 4,5 rem en tablet y escritorio), cortado como el
  boceto: "Web, ecommerce y / publicidad." y en violeta "Con identidad / propia.".
- Subtítulo nuevo (con tilde en "páginas"), cortado después de "campañas".
- CTAs actuales debajo, sin cambios.
- Firma detrás: escena de 90 vw, centro horizontal al 45,5 % y vertical al 41 % (ajustado
  comparando con el boceto, la "S." cae cerca del 73–75 % del ancho), recortada por el hero.
- `site.ts` (`hero.eyebrow`, `hero.signatureLabel`, subtítulo, `seo.description`) e
  `index.html` (description, Open Graph, Twitter): mismo mensaje. `<title>` sigue "SANS Studio".
- A `_archivo/`: `componentes/HeroVisual.tsx`, `hooks/useOrbitMotion.ts` y los estilos de la
  órbita (`estilos/hero-orbita.css`). Nada de eso se usaba en otro lado.
- Fraunces: ya se había quitado en la ronda 3 (import, `--font-serif` y dependencia). No quedaba
  nada que sacar. Las pastillas de servicios tampoco estaban desde la ronda 3.

### Bloque 3. Móvil y tablet
- 375 × 812 y 390 × 844: etiqueta, titular, subtítulo y los dos CTAs entran en la primera
  pantalla (el segundo CTA termina en 498 y 501 px). La firma va detrás, más chica, al 60 % de
  opacidad. Sin scroll horizontal en ningún ancho.
- 768 y 1024: la misma composición escalada; en 768 la firma baja al 70 % de opacidad.
- 1920+: la escena tiene tope (`min(90vw, 160svh, 108rem)`) y la composición vive en un marco
  de 1920 px como máximo, centrado.

## Decisiones que tomé solo

1. **Sin `localStorage` en la pausa.** El pedido decía conservar la clave `sans-hero-motion`, pero
   desde la ronda 4 la pausa no se guarda y la política de privacidad (sección 05) dice que no
   usamos `localStorage`. Para no tocar textos legales, la pausa dura hasta recargar.
2. **Botón de pausa separado.** En la ronda 5 la propia órbita era el botón. Volví al botón
   `sr-only-focusable` (aparece abajo a la derecha al recibir el foco) más Escape, como pedía
   el prompt.
3. **Período.** El código de `banner.html` avanza la fase π cada 18 s: media oscilación en 18 s y
   el ciclo completo en 36 s. Copié la fórmula tal cual (se ve idéntico al original).
4. **Sin `touch-action: pan-y`.** El original lo usa en toda la página; en el hero impediría el
   zoom con dos dedos. En táctil el parallax responde al arrastrar, como en el original.
5. **Peso del titular.** "Liviano (regular)": usé 400.
6. **Tipografía.** El boceto parece Poppins; con Plus Jakarta la diferencia se nota poco
   (letras algo más estrechas). No la cambié.
7. **Legibilidad.** Agregué una sombra de texto oscura y sutil al titular y al subtítulo. El
   subtítulo blanco sobre lo más claro que puede tener detrás (el borde violeta) da ~8,6:1.
   El violeta del acento sobre una línea del borde baja, pero las líneas son finas y la sombra
   las separa; sobre negro da 5,9:1.
8. **Commits.** Los bloques 2 y 3 comparten la misma hoja de estilos y van en un solo commit.

## Pendiente
- Medir rendimiento (FPS de la firma) en la PC de escritorio y en un celular real: en la
  netbook no es representativo.
- `og:image` sigue siendo la del logo; si querés una con la firma, hay que generarla.

## Cómo actualizar la firma
Exportá desde Affinity la mesa completa como `firma.svg` (lienzo 440 × 440, fondo transparente)
y reemplazá `public/brand/firma.svg`. El color del SVG no importa: lo ponen `--sig-edge` y
`--sig-face` en `src/styles/index.css`. Si querés, guardá también la copia en
`assets-origen/motion/`.

## Cómo volver al hero anterior
`git checkout mejoras-landing` (el hero con órbita, rondas 3 a 5 incluidas en su último commit).

## Verificación
- `npm run typecheck` y `npm run build`: sin errores.
- `dist/` incluye `brand/firma.svg` y el CSS lo referencia como `/brand/firma.svg`. Sin rutas
  absolutas ni "Downloads" en `dist/` ni en `src/`.
- Capturas en `_archivo/capturas-hero-firma/`: 1456, 1920, 1024, 768, 390, 375, movimiento
  reducido, transición a Servicios y botón de pausa con foco.
- Probado con Playwright: la firma se mueve, el parallax responde con el puntero lejos de la
  escena, el botón pausa y reanuda, Escape pausa, y con movimiento reducido queda quieta y
  sin botón.

## Ronda 2 del hero (23 de noviembre de 2026): header oculto sobre el banner y pantallas bajas

- **Header:**
  - Oculto mientras el hero está en pantalla: se va hacia arriba y no recibe clics.
  - Aparece con un deslizamiento de 0,3 s cuando el hero termina de salir por arriba, y se
    oculta otra vez al volver al banner. Usa un IntersectionObserver sobre `#inicio`, no
    escucha el scroll.
  - Sigue en el orden de tabulación: si recibe el foco con el teclado, aparece.
  - Con el menú móvil abierto, siempre visible.
  - Con "reducir movimiento" aparece sin deslizarse.
- **Etiqueta "SANS STUDIO":** sin header encima, sube al ~11 % del alto, como el boceto.
- **"No se ve al 100 %" en escritorio:**
  - Con 1920 × 1080 el navegador deja ~1920 × 945 de página. Con el escalado de Windows al
    125 % queda ~1536 × 730.
  - En pantallas bajas el hero quedaba más alto que la pantalla. Ahora el titular se limita
    también por el alto (`min(3,8 vw, 6,8 svh)`) y el margen inferior bajó de 7 a 5 rem.
  - Medido: el hero mide exactamente la pantalla y los CTAs entran en todos los tamaños
    probados (1920 × 1080 y × 945, 1536 × 730, 1366 × 657, 1456 × 819, 1024, 768, 390, 375).
- **"Error de seguridad":** abrir `dist/index.html` con doble clic (`file:///`) hace que Chrome
  bloquee los scripts y estilos (CORS), y la página queda rota.
  - Nuevo `abrir-landing.cmd`: con doble clic levanta el servidor y abre la landing en el
    navegador (la primera vez instala las dependencias si faltan).
  - Hay que dejar la ventana negra abierta mientras se mira la página.
  - Si un enlace `localhost` que te paso deja de responder, es porque el servidor se cerró:
    usá ese archivo.
- Capturas nuevas en `_archivo/capturas-hero-firma/` (`hero-<ancho>x<alto>.png` y
  `header-despues-del-hero.png`).

## Ronda 3 del hero (23 de noviembre de 2026): firma entera y un solo botón

- Hubo un malentendido: "encabezado" era el banner, no el header. El commit del header
  (`b8df971`) se deshizo con `git revert` (`199f6a1`). El header quedó como antes, con el
  "Hablemos" y el logo de 44 px.
- **Banner:**
  - Se sacó "Hablemos por WhatsApp" y queda solo "Ver servicios". `hero.primaryCta` en `site.ts`
    quedó sin uso, con un comentario.
  - Firma más chica, para que se vea entera la parte de arriba de la "S":
    - escritorio: `min(66vw, 112svh, 80rem)`, centrada al 47 % / 55 %;
    - celular: `min(118vw, 74svh)`, al 50 % / 62 %, debajo del texto.
  - La etiqueta "SANS STUDIO" subió al ~4,5 % del alto y tiene una sombra oscura, para no
    pisarse con el rulo superior de la firma.
  - Verificado: sin scroll horizontal y el botón entra en la primera pantalla en todos los
    tamaños (1920 × 1080 y × 945, 1456 × 819, 1366 × 657, 1024, 768, 390 y 375). Capturas
    actualizadas en `_archivo/capturas-hero-firma/hero-<ancho>x<alto>.png`.
