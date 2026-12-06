import { useState } from 'react';
import { Plus } from 'lucide-react';
import { faqSection, faqs } from '../config/site';
import { revealStep } from '../lib/style';
import Section from './ui/Section';

/**
 * Acordeón accesible: cada pregunta es un <button> nativo (Enter y
 * Espacio funcionan solos) con aria-expanded y aria-controls. El panel
 * cerrado usa visibility:hidden, así no recibe foco ni lo leen los
 * lectores de pantalla, y se puede animar la altura.
 */
export default function Faq() {
  const [open, setOpen] = useState<Set<number>>(() => new Set());

  const toggle = (index: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });

  return (
    <Section id="preguntas" labelledBy="preguntas-title" divider>
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <h2 id="preguntas-title" data-reveal className="max-w-[14ch] text-h2 lg:sticky lg:top-[calc(var(--header-h)+3rem)]">
            {faqSection.title}
          </h2>
        </div>

        <div className="border-t border-line lg:col-span-7">
          {faqs.map((item, index) => {
            const isOpen = open.has(index);
            const buttonId = `faq-boton-${index}`;
            const panelId = `faq-panel-${index}`;
            return (
              <div key={item.question} data-reveal style={revealStep(index)} className="faq-item border-b border-line">
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggle(index)}
                    className="group flex w-full items-center justify-between gap-6 py-6 text-left font-display text-[1.125rem] leading-snug font-bold tracking-[-0.01em] text-ink transition-colors duration-200 hover:text-accent sm:text-[1.25rem]"
                  >
                    <span>{item.question}</span>
                    <span
                      aria-hidden="true"
                      className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full border transition-[transform,border-color,color] duration-300 ease-out-soft ${
                        isOpen ? 'rotate-45 border-accent text-accent' : 'border-muted text-ink group-hover:border-accent group-hover:text-accent'
                      }`}
                    >
                      <Plus className="size-4" strokeWidth={2} />
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  className={`faq-panel grid ${isOpen ? 'is-open' : ''}`}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-[60ch] pr-12 pb-7 text-muted">{item.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
