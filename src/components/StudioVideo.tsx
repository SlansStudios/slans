import { Play } from 'lucide-react';
import { asset, whoSection } from '../config/site';
import VideoPlayer from './ui/VideoPlayer';

/**
 * Video de presentación (Quiénes somos), siempre en 16:9 para
 * que no haya saltos de diseño.
 * - Sin archivo (whoSection.video.src vacío): marcador "Próximamente".
 * - Con archivo: portada y botón de play (VideoPlayer.tsx), sin reproducción
 *   automática. Subtítulos WebVTT y transcripción opcionales.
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
      <VideoPlayer
        src={src}
        poster={v.poster.trim() ? asset(v.poster.trim()) : undefined}
        title={v.title}
        width={1280}
        height={720}
      >
        {v.captions.trim() && (
          <track kind="captions" src={asset(v.captions.trim())} srcLang="es" label={v.captionsLabel} default />
        )}
      </VideoPlayer>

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
