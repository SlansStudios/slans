import { projects, showProjects } from '../config/site';
import Section, { SectionHeader } from './ui/Section';

/**
 * Proyectos — desactivado hasta tener trabajos reales.
 * Para activarlo: cargá `projects` y poné `showProjects = true` en
 * src/config/site.ts. También conviene sumar { label: 'Proyectos',
 * target: 'proyectos' } a `nav`.
 */
export default function Projects() {
  if (!showProjects || projects.length === 0) return null;

  return (
    <Section id="proyectos" labelledBy="proyectos-title" divider>
      <SectionHeader id="proyectos-title" title="Proyectos" />
      <ul className="mt-16 grid gap-8 md:grid-cols-2">
        {projects.map((project) => (
          <li key={project.title} className="overflow-hidden rounded-lg border border-line bg-surface">
            {project.image && (
              <img
                src={project.image}
                alt=""
                width={800}
                height={500}
                loading="lazy"
                decoding="async"
                className="aspect-[16/10] w-full object-cover"
              />
            )}
            <div className="p-8">
              <h3 className="text-h3">
                {project.url ? (
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-line underline-offset-4 hover:text-accent hover:decoration-accent"
                  >
                    {project.title}
                    <span className="sr-only"> (se abre en una pestaña nueva)</span>
                  </a>
                ) : (
                  project.title
                )}
              </h3>
              <p className="mt-3 text-muted">{project.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
