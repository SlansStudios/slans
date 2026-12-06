import { Play } from 'lucide-react';
import { asset, whoSection } from '../config/site';

const typeOf = (src: string) => (src.toLowerCase().endsWith('.webm') ? 'video/webm' : 'video/mp4');

/**
 * Video "así funciona el estudio" (Quiénes somos), siempre en 16:9 para
 * que no haya saltos de diseño.
 * - Sin archivo (whoSection.video.src vacío): marcador "Próximamente".
 * - Con archivo: controles nativos, sin reproducción automática y
 *   preload="none" (no descarga nada hasta que se aprieta reproducir; solo
 *   el póster, si hay). Subtítulos WebVTT y transcripción opcionales.
 */
export default function StudioVideo() {
  const v = whoSection.video;
  const src = asset(v.src.trim());
  const transcript = v.transcript.trim();

  if (!src) {
    return (
      <div className="studio-video studio-video--placeholder">
        <span aria-hidden="true" className="studio-video__play">
          <Play className="size-6 translate-x-[2px]" strokeWidth={1.5} />
        </span>
        <p className="studio-video__label">{v.placeholder}</p>
      </div>
    );
  }

  return (
    <figure>
      <video
        className="studio-video"
        controls
        playsInline
        preload="none"
        poster={v.poster.trim() ? asset(v.poster.trim()) : undefined}
        aria-label={v.title}
        width={1920}
        height={1080}
      >
        {v.srcWebm.trim() && <source src={asset(v.srcWebm.trim())} type="video/webm" />}
        <source src={src} type={typeOf(src)} />
        {v.captions.trim() && (
          <track kind="captions" src={asset(v.captions.trim())} srcLang="es" label={v.captionsLabel} default />
        )}
      </video>

      {transcript && (
        <details className="studio-video__transcript mt-4">
          <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-accent-strong underline decoration-transparent underline-offset-[6px] hover:decoration-accent-strong">
            {v.transcriptLabel}
          </summary>
          <div className="mt-3 space-y-3 text-muted">
            {transcript.split(/\n\s*\n/).map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </details>
      )}
    </figure>
  );
}
