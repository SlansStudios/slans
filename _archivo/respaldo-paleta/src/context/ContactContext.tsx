import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';

interface ContactContextValue {
  /** true mientras el aviso de "contacto próximamente" está abierto. */
  pendingOpen: boolean;
  /** Abre el aviso y recuerda qué elemento lo abrió para devolverle el foco. */
  openPending: (trigger?: HTMLElement | null) => void;
  /** Cierra el aviso y devuelve el foco al elemento que lo abrió. */
  closePending: () => void;
}

const ContactContext = createContext<ContactContextValue | null>(null);

export function ContactProvider({ children }: { children: ReactNode }) {
  const [pendingOpen, setPendingOpen] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);

  const openPending = useCallback((trigger?: HTMLElement | null) => {
    triggerRef.current = trigger ?? (document.activeElement as HTMLElement | null);
    setPendingOpen(true);
  }, []);

  const closePending = useCallback(() => {
    setPendingOpen(false);
    // Devolver el foco una vez que el diálogo se cerró.
    const trigger = triggerRef.current;
    requestAnimationFrame(() => trigger?.focus());
  }, []);

  const value = useMemo(
    () => ({ pendingOpen, openPending, closePending }),
    [pendingOpen, openPending, closePending],
  );

  return <ContactContext.Provider value={value}>{children}</ContactContext.Provider>;
}

export function useContact(): ContactContextValue {
  const ctx = useContext(ContactContext);
  if (!ctx) throw new Error('useContact debe usarse dentro de <ContactProvider>.');
  return ctx;
}
