import { ArrowUpRight } from "lucide-react";
import { projects } from "@/content/projects";
import { displayStyles } from "@/lib/projectTheme";

/**
 * Static project list for reduced-motion and no-WebGL visitors — the same
 * editorial content as the laptop experience, no canvas, no ScrollTriggers.
 */
export function WorkFallback() {
  return (
    <div className="grid grid-cols-1 gap-xl px-xs pb-xxl md:px-lg">
      {projects.map((project) => (
        <article key={project.slug} className="border border-hairline">
          <img
            src={project.image}
            alt={`Screenshot of the ${project.name} website`}
            className="hidden w-full md:block"
            loading="lazy"
            decoding="async"
          />
          <img
            src={project.imageMobile}
            alt={`Screenshot of the ${project.name} website on a phone`}
            className="block w-full md:hidden"
            loading="lazy"
            decoding="async"
          />

          <div className="p-md">
            <span className="block text-caption-upper uppercase text-muted-soft">
              {project.index} · {project.client}
            </span>
            <h3
              className="mt-xxs text-[34px] leading-[1.1] text-ink md:text-display-lg"
              style={displayStyles(project.theme)}
            >
              {project.name}
            </h3>
            <p className="mt-xs max-w-[62ch] text-body-md text-body">
              {project.pitch}
            </p>
            <div className="mt-sm flex flex-wrap items-center gap-xxs">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="border border-ink/20 px-xs py-[5px] text-caption-upper uppercase text-ink/80"
                >
                  {tag}
                </span>
              ))}
            </div>
            <div className="mt-sm flex items-center justify-between gap-sm">
              <span className="text-caption-upper uppercase text-muted-soft">
                {project.stat.value} · {project.stat.label}
              </span>
              <a
                href={project.url}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-xxs border-b border-ink/30 pb-xxxs text-button uppercase text-ink transition-colors hover:border-brand hover:text-brand"
              >
                Visit live
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
