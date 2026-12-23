import { useRef, useState, type ReactNode } from 'react';
import { Play } from 'lucide-react';

interface VideoPlayerProps {
  /** Ruta final del mp4 (ya pasada por asset()). */
  src: string;
  poster?: string;
  /** Nombre accesible del video; el botón se anuncia como "Reproducir [título]". */
  title: string;
  /** Medidas del archivo: reservan el lugar y evitan saltos de diseño. */
  width: number;
  height: number;
  /** Opcional: <track> de subtítulos. */
  children?: ReactNode;
}

/** Un solo video sonando a la vez: al arrancar uno, se pausan los demás. */
function pauseOthers(current: HTMLVideoElement) {
  document.querySelectorAll<HTMLVideoElement>('video[data-player]').forEach((video) => {
    if (video !== current) video.pause();
  });
}

/**
 * Video con portada y botón de play violeta. preload="none": el archivo no
 * se descarga hasta apretar el botón. Al reproducir, el botón se va y quedan
 * los controles nativos del navegador, con el foco en el video.
 */
export default function VideoPlayer({ src, poster, title, width, height, children }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  const start = () => {
    const video = videoRef.current;
    if (!video) return;
    video.controls = true; // ya mismo: sin controles, el video no puede recibir el foco
    video.focus({ preventScroll: true });
    setStarted(true);
    video.play().catch((error: DOMException) => {
      // AbortError: se pausó antes de arrancar (p. ej. por otro video); los controles quedan.
      if (error.name !== 'AbortError') setStarted(false);
    });
  };

  return (
    <div className="video-player" style={{ aspectRatio: `${width} / ${height}` }}>
      <video
        ref={videoRef}
        data-player=""
        className="video-player__video"
        src={src}
        poster={poster}
        width={width}
        height={height}
        preload="none"
        playsInline
        controls={started}
        aria-label={title}
        onPlay={(event) => pauseOthers(event.currentTarget)}
      >
        {children}
      </video>
      {!started && (
        <button type="button" className="video-player__button" aria-label={`Reproducir ${title}`} onClick={start}>
          <span aria-hidden="true" className="video-player__icon">
            <Play className="size-6 md:size-7 translate-x-[2px]" fill="currentColor" strokeWidth={1.5} />
          </span>
        </button>
      )}
    </div>
  );
}
