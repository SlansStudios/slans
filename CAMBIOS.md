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
