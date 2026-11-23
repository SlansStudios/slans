import { useEffect, useState } from 'react';

/**
 * Devuelve el id de la sección que ocupa la franja superior de la
 * pantalla (justo debajo del header), para marcarla en la navegación.
 */
export function useActiveSection(ids: string[]): string | null {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join('|');

  useEffect(() => {
    const sections = key
      .split('|')
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0 || !('IntersectionObserver' in window)) return;

    const visible = new Map<string, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) visible.set(entry.target.id, entry.isIntersecting);
        // La primera sección (en orden del documento) que cruza la franja.
        const current = sections.find((s) => visible.get(s.id));
        setActive(current ? current.id : null);
      },
      // Franja de detección: desde debajo del header hasta el 55 % de la pantalla.
      { rootMargin: '-80px 0px -45% 0px', threshold: 0 },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [key]);

  return active;
}
