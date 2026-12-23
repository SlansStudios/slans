import type { ReactNode } from 'react';
import { brand, legal, privacy } from '../config/site';
import WhatsAppButton from './ui/WhatsAppButton';

/**
 * Política de privacidad de la marca (brand.name).
 * Refleja lo que el sitio hace realmente: el Meta Pixel solo se carga si la
 * persona acepta el aviso de cookies (CookieConsent.tsx; la elección queda en
 * localStorage) y el dato temporal splash-visto en sessionStorage (bienvenida). Contacto por
 * WhatsApp, por correo y por el formulario de Contacto (ContactForm.tsx),
 * que envía a Formspree solo al tocar "Enviar mensaje".
 * Los datos del titular salen de `legal` (src/config/site.ts) y se omiten
 * mientras estén vacíos.
 */

const filled = (v: string) => v.trim().length > 0;

const lastUpdated = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long', year: 'numeric' }).format(
  new Date(`${privacy.lastUpdated}T12:00:00`),
);

function Mono({ children }: { children: ReactNode }) {
  return <code className="rounded-sm bg-surface px-1.5 py-0.5 font-mono text-[0.9em] text-ink">{children}</code>;
}

function ContactChannels() {
  const email = filled(legal.email);
  const mail = email ? (
    <>
      por correo a{' '}
      <a href={`mailto:${legal.email}`} className="font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-accent-strong">
        {legal.email}
      </a>
    </>
  ) : null;
  const whatsapp = (
    <WhatsAppButton asText message={privacy.whatsappMessage}>
      por WhatsApp
    </WhatsAppButton>
  );
  return mail ? <>{mail} o {whatsapp}</> : whatsapp;
}

interface PolicySection {
  id: string;
  title: string;
  body: ReactNode;
}

const ownerRows = [
  ['Titular', legal.ownerName],
  ['CUIT', legal.taxId],
  ['Domicilio', legal.address],
  ['Correo de contacto', legal.email],
].filter(([, v]) => filled(v));

const sections: PolicySection[] = [
  {
    id: 'responsable',
    title: 'Quién es el responsable',
    body: (
      <>
        <p>
          El responsable del tratamiento de tus datos es <strong translate="no">{brand.name}</strong>, un emprendimiento
          unipersonal con base en {legal.location}.
        </p>
        {ownerRows.length > 0 && (
          <dl className="mt-5 grid gap-x-6 gap-y-2 sm:grid-cols-[auto_1fr]">
            {ownerRows.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="font-semibold text-ink">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </>
    ),
  },
  {
    id: 'datos',
    title: 'Qué datos tratamos',
    body: (
      <>
        <p>
          Para navegar este sitio no te pedimos ningún dato: no tiene registro de usuarios, pagos ni suscripciones.
        </p>
        <p>
          Los datos personales que recibimos directamente son los que vos decidís enviarnos cuando nos hacés una
          consulta, por alguno de estos canales (si aceptás las cookies de medición, ver más abajo, Meta también recibe
          datos de tu visita):
        </p>
        <ul>
          <li>
            por el formulario de contacto: tu nombre y apellido, tu correo electrónico, tu teléfono (si lo completás),
            el servicio que te interesa y tu mensaje;
          </li>
          <li>
            por WhatsApp: tu nombre, tal como figura en tu cuenta o como nos lo indiques, tu número de teléfono y el
            contenido de tu consulta, incluidos los archivos que quieras compartir;
          </li>
          <li>por correo electrónico: tu dirección de correo y lo que nos escribas.</li>
        </ul>
        <p>
          Además, como ocurre con cualquier sitio web, el servicio de alojamiento
          {filled(legal.hostingProvider) ? <> ({legal.hostingProvider})</> : null} puede registrar datos técnicos de las
          visitas, como la dirección IP, el tipo de navegador y la fecha y hora, con fines de funcionamiento y
          seguridad. No usamos esos registros para identificarte ni para armar perfiles.
        </p>
      </>
    ),
  },
  {
    id: 'finalidad',
    title: 'Para qué los usamos',
    body: (
      <>
        <p>Usamos tus datos únicamente para:</p>
        <ul>
          <li>responder tus consultas;</li>
          <li>preparar y enviarte presupuestos;</li>
          <li>si decidís contratar un servicio, comunicarnos con vos durante el proyecto.</li>
        </ul>
        <p>
          No vendemos tus datos ni los cedemos a terceros con fines comerciales, y no los usamos para enviarte
          publicidad que no hayas pedido.
        </p>
      </>
    ),
  },
  {
    id: 'whatsapp',
    title: 'Contacto por WhatsApp',
    body: (
      <>
        <p>
          Al tocar uno de los botones de contacto se abre WhatsApp, en la aplicación o en el navegador, con un mensaje
          predefinido que podés editar antes de enviarlo. El enlace solo incluye nuestro número y ese texto: no agrega
          ningún dato tuyo.
        </p>
        <p>
          WhatsApp es un servicio de un tercero (Meta) que se rige por sus propios términos y su propia política de
          privacidad. La conversación ocurre fuera de este sitio: el sitio no recibe ni guarda el contenido de tus
          mensajes. Te recomendamos revisar la política de privacidad de WhatsApp.
        </p>
      </>
    ),
  },
  {
    id: 'formulario',
    title: 'Formulario de contacto',
    body: (
      <>
        <p>
          Para enviar el formulario tenés que aceptar esta política. Los datos que completás se envían a Formspree, un
          servicio de un tercero que recibe el formulario y nos lo reenvía por correo electrónico. No los usamos para
          nada distinto de lo que se explica en esta política.
        </p>
        <p>
          Formspree tiene sus servidores en Estados Unidos, así que al enviar el formulario tus datos se transfieren a
          ese país. Al marcar la casilla y enviarlo, aceptás esa transferencia. Formspree trata los datos según sus
          propios términos y su propia política de privacidad, que te recomendamos revisar.
        </p>
        <p>
          Tu navegador se conecta con Formspree solo cuando tocás «Enviar mensaje»; mientras navegás el sitio, no. Si en
          algún momento el formulario no puede enviarse por esa vía, se abre tu propio programa de correo con el mensaje
          listo, y en ese caso nada pasa por Formspree.
        </p>
      </>
    ),
  },
  {
    id: 'cookies',
    title: 'Cookies, medición y almacenamiento local',
    body: (
      <>
        <p>
          Este sitio usa el píxel de Meta (Facebook e Instagram) únicamente si lo aceptás en el aviso de cookies. Sirve
          para medir cuántas personas visitan el sitio y cuántas nos escriben, y para mejorar nuestras campañas de
          publicidad. Si lo aceptás, tu navegador se conecta con Meta (Estados Unidos), que puede guardar cookies y
          asociar la visita con tu cuenta de Facebook o Instagram según su propia política de privacidad. Si lo
          rechazás, o no respondés, no se carga ningún píxel ni contenido de terceros.
        </p>
        <p>
          Podés cambiar tu elección en cualquier momento desde «Preferencias de cookies», en el pie de página; si
          rechazás, borramos del sitio las cookies del píxel (_fbp y _fbc). Para recordar tu elección, el sitio guarda en tu navegador (<Mono>localStorage</Mono>) un dato con tu respuesta:{' '}
          <Mono>slans-consent-medicion</Mono>. Las tipografías se sirven desde el propio sitio, sin mapas ni videos
          incrustados de terceros.
        </p>
        <p>
          Además, anota un dato temporal en tu navegador (<Mono>sessionStorage</Mono>): <Mono>splash-visto=1</Mono>.
          Sirve solo para no repetir la animación de bienvenida mientras navegás; no contiene datos personales, no se
          envía a ningún lado y se borra solo al cerrar la pestaña.
        </p>
      </>
    ),
  },
  {
    id: 'conservacion',
    title: 'Cuánto tiempo los conservamos',
    body: (
      <p>
        Conservamos las conversaciones y los mensajes que nos enviás el tiempo necesario para atender tu consulta y, si
        contratás un servicio, durante el proyecto. Si nos pedís que los borremos, lo hacemos, salvo que una obligación
        legal nos exija conservar cierta información (por ejemplo, la vinculada a la facturación). Tené en cuenta que
        WhatsApp y Formspree conservan su propia copia de los mensajes según sus políticas.
      </p>
    ),
  },
  {
    id: 'derechos',
    title: 'Tus derechos',
    body: (
      <>
        <p>
          Tenés derecho a acceder a tus datos, a pedir que los rectifiquemos o actualicemos si son incorrectos o están
          incompletos, y a pedir que los suprimamos.
        </p>
        <p>
          Para ejercer cualquiera de estos derechos, escribinos <ContactChannels />. Te vamos a responder dentro de los
          plazos que establece la ley.
        </p>
      </>
    ),
  },
  {
    id: 'ley',
    title: 'Marco legal',
    body: (
      <>
        <p>
          Tratamos tus datos de acuerdo con la Ley 25.326 de Protección de los Datos Personales de la República
          Argentina y sus normas complementarias.
        </p>
        <p className="border-l-2 border-accent pl-4">
          El titular de los datos personales tiene la facultad de ejercer el derecho de acceso a los mismos en forma
          gratuita a intervalos no inferiores a seis meses, salvo que se acredite un interés legítimo al efecto conforme
          lo establecido en el artículo 14, inciso 3 de la Ley 25.326.
        </p>
        <p className="border-l-2 border-accent pl-4">
          La Agencia de Acceso a la Información Pública, en su carácter de órgano de control de la Ley 25.326, tiene la
          atribución de atender las denuncias y reclamos que interpongan quienes resulten afectados en sus derechos por
          incumplimiento de las normas vigentes en materia de protección de datos personales.
        </p>
      </>
    ),
  },
  {
    id: 'seguridad',
    title: 'Seguridad',
    body: (
      <p>
        Tomamos medidas razonables para proteger los datos que nos compartís: el acceso a las conversaciones, a los
        mensajes y a la información de los proyectos queda limitado a la persona a cargo de <span translate="no">{brand.name}</span>.
        Ningún sistema es completamente infalible; si detectamos un problema que afecte tus datos, te lo vamos a informar.
      </p>
    ),
  },
  {
    id: 'menores',
    title: 'Menores de edad',
    body: (
      <p>
        Los servicios de <span translate="no">{brand.name}</span> no están dirigidos a menores de 18 años. Si sos menor,
        no nos envíes datos personales sin la participación de tu madre, padre o tutor. Si nos enteramos de que
        recibimos datos de una persona menor sin esa autorización, los vamos a borrar.
      </p>
    ),
  },
  {
    id: 'cambios',
    title: 'Cambios en esta política',
    body: (
      <p>
        Podemos actualizar esta política, por ejemplo si cambia la forma de contacto o si agregamos alguna herramienta
        al sitio. Cuando eso pase, vamos a publicar la nueva versión en esta página y a actualizar la fecha de última
        actualización.
      </p>
    ),
  },
];

export default function PrivacyPolicy() {
  return (
    <article className="privacy mx-auto max-w-[37rem]">
      <header>
        <h1 id="privacidad-title" className="text-h2">
          Política de privacidad
        </h1>
        <p className="mt-4 text-small text-muted">
          Última actualización: <time dateTime={privacy.lastUpdated}>{lastUpdated}</time>
        </p>
        <p className="mt-8 text-lead text-muted">
          En <span translate="no">{brand.name}</span> cuidamos los datos de quienes nos contactan. Esta política explica,
          en términos simples, qué datos tratamos, para qué y qué derechos tenés. Si algo no queda claro, escribinos.
        </p>
      </header>

      <nav aria-labelledby="indice-title" className="mt-12 rounded-lg border border-line bg-surface p-6 sm:p-8">
        <h2 id="indice-title" className="eyebrow text-muted">
          Contenido
        </h2>
        <ol className="mt-4 grid gap-x-8 sm:grid-cols-2">
          {sections.map((s, i) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className="flex min-h-11 items-center gap-3 text-ink underline decoration-transparent underline-offset-4 hover:decoration-accent-strong"
              >
                <span aria-hidden="true" className="w-6 shrink-0 text-small font-bold text-accent tabular-nums">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {s.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {sections.map((s, i) => (
        <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="privacy-section mt-14">
          <h2 id={`${s.id}-title`} className="flex gap-3 text-h3">
            <span aria-hidden="true" className="font-display text-accent tabular-nums">
              {String(i + 1).padStart(2, '0')}
            </span>
            {s.title}
          </h2>
          <div className="privacy-body mt-5">{s.body}</div>
        </section>
      ))}
    </article>
  );
}
