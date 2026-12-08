# Optimización de rendimiento y robustez

Recorrido para que el sitio funcione y se vea bien en cualquier equipo
(escritorio, notebooks y netbooks de gama baja, tablets y celulares; con o sin
GPU; Chrome, Safari y Firefox) sin perder su identidad visual.

Respaldo previo: `respaldo-optimizacion-2026-12-06/` (src/ y public/).

---

## Fase 0 — Línea base (sitio publicado, commit `545c371`)

### El fallo de Chrome en Mac: reproducido y explicado

**Síntoma reportado:** en Chrome (Mac retina, dpr 2, ventana ~1280×650, muchas
pestañas), unos segundos después de la secuencia de entrada y moviendo el mouse,
desaparecen la firma, la bajada y el botón, y el título queda cortado por una
línea horizontal recta.

**Reproducción** (`scripts/banco/repro.mjs`, Chromium con GPU real, 1280×650, dpr 2):

| Variante | Resultado tras la secuencia + 30 s de mouse |
|---|---|
| GPU normal | Todo visible, pero la firma **parpadea**: en algunas capturas no se dibuja (0,1 % de píxeles violeta en vez de ~3 %). FPS 36–75. |
| Memoria de GPU limitada a 64 MB (`--force-gpu-mem-available-mb=64`) | **La firma desaparece por completo** en todas las capturas. El texto se mantiene. |
| Memoria de GPU limitada a 24 MB | **El mismo fallo del reporte**: firma, bajada y botón desaparecidos; del título solo queda "Tu web, ecommerce", cortado por una línea horizontal recta. |
| Sin GPU (SwiftShader, modo oculto) | Todo visible, pero a **1–2 FPS**. |

En todas las capturas, el CSS de firma, título, bajada y botón dice
`opacity: 1`, `visibility: visible`, sin `clip-path`, animaciones `running`.
**No es un problema de CSS ni de animaciones que no terminan**: es Chrome que
se queda sin memoria de GPU y deja de rasterizar parches (tiles) de las capas
compuestas. La línea recta es el borde de un tile.

**Causa:** el Inicio pide ~**316 MB de memoria de raster** a 1280×650 dpr 2
(23–27 capas compuestas que suman ~25 pantallas de área). La firma son 18 capas
de borde + 1 cara, cada una del tamaño de la firma (~1080×1000 px CSS, el doble
en dpr 2) y con `mask-image`, dentro de una escena `preserve-3d` (cada capa con
`translateZ` es una capa compuesta propia). Encima, `.sig-scene` tiene una
máscara de degradado y `.sig-face` un `filter: drop-shadow` (más superficies
intermedias). El texto se compone en su propia capa porque se superpone a la
firma ("Overlaps other composited content"), y comparte el mismo presupuesto de
memoria: cuando Chrome no llega, también lo pierde. Safari administra la memoria
de capas de otra forma y no lo muestra; un Chrome viejo con muchas pestañas tiene
mucho menos presupuesto de GPU por pestaña.

Capturas: `optimizacion/base/repro/`.

### Tabla por perfil (antes → después)

Banco `scripts/banco/banco.mjs`, primera visita con bienvenida y reposo moviendo
el mouse. Chromium con GPU real (AMD Radeon, ventana visible). "Visible" =
firma, título completo, bajada y botón presentes en píxeles al final.

**Chromium — capas del Inicio, memoria de raster y visibilidad**

| Perfil | Capas antes → después | Raster antes → después | Visible antes → después |
|---|---|---|---|
| mac-1280 (dpr 2) | 23 → 4 | 316 → 40 MB | sí → sí |
| mac-1440 (dpr 2) | 23 → 4 | 419 → 53 MB | sí → sí |
| escritorio 1920 | 23 → 4 | 187 → 24 MB | sí → sí |
| netbook 1366 (CPU 4× y 6×, 3G) | 23 → 4 | 95 → 12 MB | sí → sí |
| tablets (768–1180, dpr 2) | 13 → 4 | 122–159 → 34–42 MB | sí → sí |
| cel-390 (dpr 3, CPU 4×) | 15 → 6 | 299 → 50 MB | sí → sí |
| cel-360 (CPU 4×) | 15 → 6 | 94 → 16 MB | sí → sí |
| sin GPU | 23 → 4 | — | sí, **5 FPS** → sí, 27–72 FPS |
| sin composición por GPU | 23 → 4 | — | **falta el botón** → sí |
| memoria de GPU 24 MB | 28 → 4 | — | **faltan firma, bajada y botón** → sí |

Área compuesta: ~25 pantallas → 3,1 (−88 %). Elementos con máscara CSS: 21 → 0.

**Firefox — FPS en reposo moviendo el mouse (ventana visible)**

| Perfil | Antes | Después |
|---|---|---|
| mac-1280 | 18 y 70 (dos corridas; muy variable) | 74 |
| mac-1440 | 14–24 | 73–75 |
| escritorio 1920 | 3–13 | 75 |
| netbook 1366 | 15–25 | 73–75 |
| tablets / celulares | 75 | 75 |

**WebKit (motor de Safari; Playwright en Windows, sin aceleración de capas)**

| | Antes | Después |
|---|---|---|
| Firma visible | 2 de 11 perfiles (en dos corridas) | 11 de 11 |
| FPS en reposo | 2–12 | 9–28 |

Los FPS absolutos de WebKit en Windows no representan a Safari en Mac (que usa
la GPU); sí la diferencia: el costo de dibujo bajó y la firma ya no se pierde.

### Causas de mayor costo, ordenadas

1. **18 capas de borde + cara de la firma, cada una compuesta** (`translateZ`
   en `preserve-3d`) y del tamaño de la firma (~1080×1000 px CSS, ×4 en dpr 2):
   ~300 MB de raster. Es la causa del fallo.
2. **`mask-image` en cada capa de la firma**: Chrome necesita una superficie de
   máscara adicional por capa (casi duplica la memoria).
3. **Máscara de degradado en `.sig-scene`**: una superficie intermedia más,
   del tamaño de toda la escena.
4. **`filter: drop-shadow` en la cara**: otra superficie intermedia,
   redibujada cuando cambia la inclinación.
5. **Texto compuesto por superposición** ("overlaps other composited
   content"): comparte el presupuesto de memoria y se pierde con la firma.
6. **Firefox redibuja un `<svg>` inline bajo una transformación animada** en
   cada cuadro (1–18 FPS en escritorio).
7. **Dos animaciones continuas sobre la escena** (deriva y zoom) más la
   inclinación por puntero: tres transformaciones encadenadas recalculadas
   por cuadro.
8. **`backdrop-filter` de 20 px** en header y botones glass: costoso sin GPU.
9. **Secciones largas debajo del pliegue sin `content-visibility`**: estilo y
   layout de toda la página en la carga.
10. **La espera de `firma-solida.svg`** (pedido de red) antes de arrancar la
    bienvenida: en redes lentas la retrasaba.

---

## Cambios hechos

### Fase 1 — El contenido nunca desaparece

- El texto del Inicio es visible por defecto: las entradas (`enter-up` del
  texto, `visual-in` de la firma) usan `animation-fill-mode: backwards`. Si la
  animación no corre o se corta, el texto queda en su estado final.
- El recorte de la firma pasó del `<section class="hero">` a un fondo propio
  (`.hero-fondo`, `overflow: hidden`). El texto (`.hero-content`) queda afuera
  y encima: ningún `overflow`, `clip-path` ni máscara puede cortarle líneas.
  El alto sigue en `min-height: 100svh` (respaldo `100vh`).
- Tope de la bienvenida: `splash.topeMs` (6 s desde que empieza la
  secuencia, que dura ~4,3 s) en `src/config/site.ts`. `splash.ts` fuerza el
  estado final del Inicio al llegar y, si el JavaScript fallara, el script de
  `index.html` lo hace a los 9 s de la carga (quita el violeta, `data-splash`
  e `inert`). Contarlo desde la carga cortaba el final de la secuencia en
  Firefox, que arranca un poco más tarde.
- La pausa global ya terminaba la bienvenida (Escape/clic) y no afecta las
  entradas del texto, que siempre terminan visibles.

### Fase 2 — La firma (la causa del fallo)

- `HeroSignature.tsx`: la firma es **una sola imagen SVG** en un único
  elemento con la pose 3D (`.sig-pose`: perspectiva 1000 px + rotación, como
  el original). Adentro: copias del mismo trazo (`<use>`) para el borde
  violeta, el reflejo claro y la cara. Sin `mask-image` CSS, sin
  `preserve-3d`, sin `filter`.
- Relieve exacto: una capa paralela a la cara a `z` px detrás, vista con la
  perspectiva, es la cara escalada por `d0 / (d0 + z)` alrededor del pie de la
  perpendicular desde el ojo (proyección central entre planos paralelos). Se
  calcula con el tamaño real de la firma (ResizeObserver, una vez por cuadro
  como mucho). Comparación píxel a píxel con la versión publicada (firma
  quieta, 1280×650): **0,54 % de píxeles distintos**, diferencia media 0,38/255.
- El fundido hacia la derecha es un `<mask>` dentro del mismo SVG (se
  rasteriza una vez con él), no una máscara sobre una capa compuesta.
- El SVG se arma en la página (colores de las variables CSS) y se muestra como
  `<img>` con una URL `data:`. Inline, Firefox lo redibujaba en cada cuadro
  de la animación (3 FPS a 1920×1080); como imagen se rasteriza una vez y
  después solo se mueve (75 FPS). Chromium: igual (4 capas, 40 MB).
- La S sólida de la bienvenida también se arma en la página (`.sig-solida`):
  ya no se precarga ni se espera `firma-solida.svg`.
- Movimiento continuo: **una sola animación** (`.sig-float`: deriva, rotación
  y zoom). Puntero e inclinación los aplica JavaScript sobre dos elementos,
  solo mientras se acomodan. Pausa con pestaña oculta, fuera de pantalla y
  pausa global (ya existía).
- Paths generados: `npm run firma` (regenera `firma-solida.svg` y
  `src/lib/firmaTrazos.ts` desde `public/brand/firma.svg`).

**Resultado en el Inicio (1280×650, dpr 2):** 23 capas que dibujan → **4**;
área compuesta 24,9 pantallas → **3,1**; memoria de raster ~316 MB → **~40 MB**
(−87 %); elementos con máscara 21 → 1 (dentro del svg); filtros 1 → 0;
animaciones continuas 2 → 1.

### Fase 3 — Efectos

- Glass: `--glass-blur` 20 px → **12 px**. Ya se aplicaba solo al interactuar.
- No existe un "cursor-punto" en el código actual: no hay nada que optimizar
  ahí. El único seguimiento del puntero es el de la firma (rAF, listeners
  pasivos, solo puntero fino).
- Nivel "bajo": sin animaciones en bucle (resplandores, respiración de
  contacto; la órbita y la firma ya estaban quietas) y **sin
  `backdrop-filter`** (header, fondo del modal, botones glass), con fondos
  sólidos semitransparentes.
- `content-visibility: auto` + `contain-intrinsic-size: auto 900px` en
  Servicios, Proceso, Proyectos, Preguntas, Contacto y footer. Quiénes somos
  queda afuera: su resplandor se sale de la caja y la contención lo recortaría.

### Fase 4 — Nivel automático

- `index.html` decide el nivel antes del primer pintado: el de `site.ts` es el
  techo; ahorro de datos, ≤ 2 GB o ≤ 2 núcleos → "bajo"; ≤ 4 GB o ≤ 4 núcleos,
  pantalla táctil o más de 9 M de píxeles físicos → como mucho "medio".
  En "bajo" no hay bienvenida. No se guarda nada.
- `src/lib/rendimiento.ts`: nivel reactivo + sonda de FPS (~600 ms, mediana del
  tiempo entre cuadros: un tirón aislado no la engaña). Durante la entrada, si
  da menos de 40 FPS, baja un nivel y termina la secuencia en el estado final.
  Sin bienvenida, mide una vez al ver el Inicio.
- Nota: un iPhone en modo de bajo consumo limita la página a 30 FPS; ahí la
  sonda omite la bienvenida (no gastar batería en la entrada).
- "Reducir movimiento" no baja el nivel: ya deja todo quieto, y bajar el nivel
  solo quitaría el vidrio (que no es movimiento).

### Fase 5 — Carga

- JS inicial ~69 KB gzip (objetivo < 150 KB): ya cumplido. Se probó separar la
  vista Sitio con `React.lazy` y se descartó: el ruteo (foco al título, scroll
  a la sección) y las apariciones buscan el contenido apenas cambia la vista, y
  con el bloque todavía en camino podían quedar sin foco o invisibles. Ahorro
  posible: ~8 KB gzip.
- Imágenes de `public/trabajos/`: ya en WebP y todas < 80 KB (máx. 55 KB).
- Fuentes: Manrope (variable) y Space Grotesk 700, subconjunto latino
  precargado, `font-display: swap` y respaldos con métricas ajustadas (CLS 0).
- Video: no configurado (no se descarga nada).

## Fase 6 — Pruebas finales

**El fallo de Chrome en Mac** (`repro.mjs`, 1280×650 dpr 2, 60 s con mouse):

| Variante | Antes | Después |
|---|---|---|
| Memoria de GPU 24 MB | firma, bajada y botón desaparecen; título cortado | todo visible en las 17 muestras, 74–75 FPS |
| Sin GPU (SwiftShader) | 1–2 FPS | todo visible en las 18 muestras, 72–74 FPS |

**Lighthouse** (servidor local sin compresión; GitHub Pages comprime):

| | Rend. | Accesib. | Buenas prácticas | LCP | CLS | TBT |
|---|---|---|---|---|---|---|
| Móvil, publicado | 100 | 100 | 100 | 1,4 s | 0 | 0 ms |
| Móvil, nuevo | 99 | 100 | 100 | 1,9 s | 0 | 0 ms |
| Escritorio, publicado | 100 | 100 | 100 | 0,3 s | 0 | 0 ms |
| Escritorio, nuevo | 100 | 100 | 100 | 0,4 s | 0 | 0 ms |

Informes: `optimizacion/lighthouse/`.

**Casos borde** (28/28 OK, Chromium y Firefox):
bienvenida en la primera visita; texto visible al terminar, en pausa, en
"bajo", con reducir movimiento y en ventanas de 1280×600, 1024×600 y 360×640;
foco visible con teclado; pausa global (Enter sobre "Pausar animación") detiene
y reanuda la firma; reducir movimiento → sin bienvenida y firma quieta; 2 GB de
memoria → nivel "bajo", sin bienvenida, firma quieta y sin `backdrop-filter`;
JavaScript caído → el violeta se retira solo a los 3 s; CPU 20× → la sonda
baja el nivel y la entrada termina a los 2,9 s; entrar por `#contacto` deja la
sección arriba (con `content-visibility`); axe WCAG 2.2 AA sin violaciones
(Inicio y página completa); consola sin errores.

**Aceptación con 60 s de reposo moviendo el mouse** (`banco-60s.log`):
Chromium 15/15 perfiles todo visible, 73–75 FPS en reposo (incluye sin GPU,
sin composición por GPU, raster por software y 24 MB de GPU); Firefox 5/5
perfiles medidos todo visible, 74–75 FPS. El resto de esa corrida (Firefox
tablets/celulares y WebKit) se cortó porque la computadora se quedó sin
memoria; esos perfiles pasaron con 15 s de reposo.

## Publicar en GitHub Pages

Igual que siempre: commit y push a `main`; la acción de GitHub compila con
`BASE_PATH=/slans/` y publica. Para probar antes en local:
`MSYS_NO_PATHCONV=1 BASE_PATH=/slans/ npm run build` y
`npx vite preview --base /slans/` (en PowerShell: `$env:BASE_PATH='/slans/'`).
Las capturas del banco no se suben (`.gitignore`); se regeneran con los scripts.

## Cómo repetir las pruebas

Requisitos: Node 20+, Playwright global (`npm i -g @playwright/cli` y
`npx playwright install chromium firefox webkit`) y Lighthouse global
(`npm i -g lighthouse`). Playwright no es dependencia del proyecto
(`scripts/banco/pw.mjs` lo busca en la instalación global o en
`PLAYWRIGHT_PATH`).

```bash
# Sitio publicado o local (npm run build && npx vite preview con BASE_PATH=/slans/)
URL=https://slansstudios.github.io/slans/

# Fallo de Chrome en Mac (variantes: normal, sin-gpu, sin-composicion-gpu,
# raster-software, poca-memoria-gpu, muy-poca-memoria-gpu)
node scripts/banco/repro.mjs $URL muy-poca-memoria-gpu optimizacion/repro --headed

# Capas compuestas y memoria de raster del Inicio
node scripts/banco/capas.mjs $URL 1280 650 2

# Banco completo por perfil (con ventana visible: usa la GPU real)
node scripts/banco/banco.mjs $URL optimizacion/chromium.json --navegador=chromium --capturas=optimizacion/capturas
node scripts/banco/banco.mjs $URL optimizacion/firefox.json --navegador=firefox
node scripts/banco/banco.mjs $URL optimizacion/webkit.json --navegador=webkit
```

En Git Bash, para compilar con la base de GitHub Pages:
`MSYS_NO_PATHCONV=1 BASE_PATH=/slans/ npm run build`.
