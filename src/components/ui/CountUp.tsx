import { useEffect, useRef, useState } from 'react';

interface CountUpProps {
  /** Valor final tal como se muestra, por ejemplo "03". */
  value: string;
  className?: string;
}

/**
 * Cuenta desde 0 hasta `value` una sola vez, cuando entra en pantalla.
 * Conserva los ceros a la izquierda ("00" → "03"). Con "reducir
 * movimiento" o sin JavaScript se ve el valor final desde el inicio.
 * Es decorativo: el número real lo comunica la lista ordenada.
 */
export default function CountUp({ value, className = '' }: CountUpProps) {
  const target = parseInt(value, 10);
  const width = value.length;
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el || Number.isNaN(target)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

    const duration = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fx-count-duration')) || 900;
    const pad = (n: number) => String(n).padStart(width, '0');
    setShown(pad(0));
    let frame = 0;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          setShown(pad(Math.round(eased * target)));
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [target, width]);

  return (
    <span ref={ref} aria-hidden="true" className={`tabular-nums ${className}`}>
      {shown}
    </span>
  );
}
