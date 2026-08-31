import { useLayoutEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { gsap, ScrollTrigger } from "@/lib/scroll";
import { setSectionProgress } from "@/lib/store";
import { projects, type Project } from "@/content/projects";
import {
  bodyStyles,
  captionStyles,
  displayStyles,
  statStyles,
} from "@/lib/projectTheme";
import { SplitReveal } from "@/components/SplitReveal";
import { WorkFallback } from "@/components/sections/WorkFallback";

/**
 * Selected Work — five laptops lined up in the fixed WebGL canvas behind
 * this DOM. Each project gets one full-height scroll segment; the laptop
 * whose segment is centered opens its lid (Laptops.tsx reads the same
 * progress from the store) while the segment's overlay fades in with the
 * project info. The DOM here is transparent scaffolding: segments drive
 * scroll, overlays carry the type.
 */
export function Work({ fallback }: { fallback: boolean }) {
  const segmentsRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (fallback) return;
    const root = segmentsRef.current;
    if (!root) return;

    const triggers: ScrollTrigger[] = [];

    // Single source of truth for the 3D layer — progress across the whole
    // segments container (lead-in + 5 segments + lead-out).
    triggers.push(
      ScrollTrigger.create({
        trigger: root,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => setSectionProgress("work", self.progress),
      }),
    );

    const segments = root.querySelectorAll<HTMLElement>("[data-work-segment]");
    segments.forEach((segment, i) => {
      const overlay = segment.querySelector<HTMLElement>("[data-work-overlay]");
      if (overlay) {
        // Fade in over the first quarter of the segment's crossing, hold,
        // fade out over the last quarter — matches the lid open window.
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: segment,
            start: "top 55%",
            end: "bottom 45%",
            scrub: 0.4,
          },
        });
        tl.fromTo(
          overlay,
          { autoAlpha: 0, y: 24 },
          { autoAlpha: 1, y: 0, duration: 0.25, ease: "none" },
          0,
        ).to(overlay, { autoAlpha: 0, y: -24, duration: 0.25, ease: "none" }, 0.75);
        if (tl.scrollTrigger) triggers.push(tl.scrollTrigger as ScrollTrigger);
      }

      triggers.push(
        ScrollTrigger.create({
          trigger: segment,
          start: "top 50%",
          end: "bottom 50%",
          onToggle: (self) => {
            if (self.isActive && counterRef.current)
              counterRef.current.textContent = projects[i].index;
          },
        }),
      );
    });

    return () => triggers.forEach((t) => t.kill());
  }, [fallback]);

  return (
    <section id="work" aria-label="Selected work" className="relative">
      <header className="px-xs pb-xl pt-super md:px-lg">
        <SplitReveal
          as="h2"
          className="max-w-[900px] text-display-lg text-ink md:text-display-xl"
        >
          Five builds. Real businesses. All still on the road.
        </SplitReveal>
      </header>

      {fallback ? (
        <WorkFallback />
      ) : (
        <div ref={segmentsRef} className="relative">
          <div className="h-[20svh]" aria-hidden="true" />
          {projects.map((project) => (
            <div
              key={project.slug}
              data-work-segment
              className="relative h-svh"
            >
              <WorkOverlay project={project} />
            </div>
          ))}
          <div className="h-[20svh]" aria-hidden="true" />

          {/* Race-position counter, pinned to the deck */}
          <div
            className="pointer-events-none absolute inset-y-0 right-xs z-20 hidden md:block"
            aria-hidden="true"
          >
            <div className="sticky top-1/2 flex -translate-y-1/2 flex-col items-end">
              <span
                ref={counterRef}
                className="text-[40px] font-bold leading-none tracking-[-0.8px] text-brand"
              >
                01
              </span>
              <span className="mt-xxxs text-caption-upper uppercase text-muted-soft">
                / 05
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/**
 * Underlined editorial link, caustics-demo style — label over a bar tinted
 * with the project's own accent color.
 */
function VisitLive({ url, accent }: { url: string; accent: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="group pointer-events-auto inline-block"
    >
      <span className="inline-flex items-center gap-xxs text-button uppercase text-ink transition-colors group-hover:text-[color:var(--project-accent)]">
        Visit live
        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </span>
      <span
        className="mt-xxs block h-[2px] w-full"
        style={{ backgroundColor: accent }}
      />
    </a>
  );
}

/**
 * Per-project overlay, composed like the pmndrs caustics demo: the laptop
 * floats center-stage while the info is scattered around it as an editorial
 * layout — oversized split name, caption fragments in the free corners, a
 * spec-cell stat, and the pitch + link anchored bottom-left. Everything
 * stays clear of the centered top nav pill (desktop) and the floating
 * bottom nav (mobile). The whole layer is the GSAP fade target.
 */
function WorkOverlay({ project }: { project: Project }) {
  const [firstWord, ...restWords] = project.name.split(" ");
  const restOfName = restWords.join(" ");
  const { theme } = project;
  const display = displayStyles(theme);
  const stat = statStyles(theme);
  const caption = captionStyles(theme);
  const body = bodyStyles(theme);
  return (
    <div
      className="pointer-events-none absolute inset-0"
      style={{ "--project-accent": theme.accent } as React.CSSProperties}
    >
      <div data-work-overlay className="absolute inset-0 opacity-0">
        {/* Top-left: index + client (the nav pill is centered — corners are free) */}
        <div className="absolute left-xs top-xs max-w-[60%] md:left-lg md:top-xl md:max-w-[26%]">
          <span
            className="block text-caption-upper uppercase text-[color:var(--project-accent)]"
            style={caption}
          >
            {project.index} / 05
          </span>
          <span
            className="mt-xxxs block text-caption-upper uppercase text-body"
            style={caption}
          >
            {project.client}
          </span>
        </div>

        {/* Top-right: year, tabular like the caustics date stamp */}
        <div className="absolute right-xs top-xs text-right md:right-lg md:top-xl">
          <span
            className="block text-caption-upper uppercase tabular-nums text-muted-soft"
            style={caption}
          >
            —<br />
            {project.year}
          </span>
        </div>

        {/* Desktop: name split across the stage, overlapping the laptop,
            set in the project's own display face */}
        <h3 className="hidden md:block">
          <span
            className="absolute left-lg top-[17svh] text-[clamp(44px,7.5vw,110px)] leading-[0.9] text-ink"
            style={display}
          >
            {firstWord}
          </span>
          {restOfName && (
            <span
              className="absolute bottom-[16svh] right-lg text-right text-[clamp(44px,7.5vw,110px)] leading-[0.9] text-ink"
              style={display}
            >
              {restOfName}
            </span>
          )}
        </h3>

        {/* Desktop: stat spec-cell, mid-left */}
        <div className="absolute left-lg top-1/2 hidden -translate-y-1/2 md:block">
          <span
            className="block text-[56px] leading-none tracking-[-1.1px] text-ink"
            style={stat}
          >
            {project.stat.value}
          </span>
          <span className="mt-xxxs block max-w-[20ch] text-caption-upper uppercase text-muted-soft">
            {project.stat.label}
          </span>
        </div>

        {/* Desktop: tags as a caption line, bottom-right */}
        <span
          className="absolute bottom-lg right-lg hidden text-caption-upper uppercase text-muted-soft md:block"
          style={caption}
        >
          {project.tags.join(" · ")}
        </span>

        {/* Desktop: pitch + link, bottom-left */}
        <div className="absolute bottom-lg left-lg hidden max-w-[380px] md:block">
          <p className="text-body-md text-body" style={body}>
            {project.pitch}
          </p>
          <div className="mt-sm">
            <VisitLive url={project.url} accent={theme.accent} />
          </div>
        </div>

        {/* Mobile: bottom-anchored editorial stack, above the floating nav */}
        <div className="absolute inset-x-xs bottom-super md:hidden">
          <h3
            className="text-[13vw] leading-[0.9] text-ink"
            style={display}
          >
            {project.name}
          </h3>
          <div className="mt-sm flex items-end justify-between gap-sm">
            <div>
              <span
                className="block text-[40px] leading-none tracking-[-0.8px] text-ink"
                style={stat}
              >
                {project.stat.value}
              </span>
              <span className="mt-xxxs block max-w-[24ch] text-caption-upper uppercase text-muted-soft">
                {project.stat.label}
              </span>
              <span
                className="mt-xs block text-caption-upper uppercase text-muted-soft"
                style={caption}
              >
                {project.tags.join(" · ")}
              </span>
            </div>
            <div className="shrink-0">
              <VisitLive url={project.url} accent={theme.accent} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
