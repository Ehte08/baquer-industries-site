import { memo, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { gsap, lenis, ScrollTrigger } from "@/lib/scroll";
import { setSectionProgress } from "@/lib/store";
import { projects, type Project } from "@/content/projects";
import {
  bodyStyles,
  captionStyles,
  displayStyles,
  statStyles,
} from "@/lib/projectTheme";
import { SplitReveal } from "@/components/SplitReveal";
import { CountUp } from "@/components/CountUp";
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
  // Which project is centred. State rather than a ref because the position
  // marks render from it; it changes five times per pass through the section,
  // and WorkOverlay is memoised so the overlays do not re-render with it.
  const [active, setActive] = useState(0);

  /**
   * Jump to a project. Scrolling a segment's top to the viewport top is
   * exactly where its laptop is centred: the container is 0.2vh of lead plus
   * five full-height segments, and the trigger spans container + 1 viewport,
   * so segment i's top and focalIndex(p) === i land on the same scroll.
   */
  const jumpTo = (i: number) => {
    const target = segmentsRef.current?.querySelectorAll<HTMLElement>(
      "[data-work-segment]",
    )[i];
    if (!target) return;
    if (lenis) lenis.scrollTo(target, { duration: 1.1 });
    else target.scrollIntoView({ behavior: "smooth" });
  };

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
        // invisible until scrolled to, so keep it off the tab order to start
        overlay.setAttribute("inert", "");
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
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.25,
            ease: "none",
            onStart: () => overlay.removeAttribute("inert"),
            onReverseComplete: () => overlay.setAttribute("inert", ""),
          },
          0,
        ).to(
          overlay,
          {
            autoAlpha: 0,
            y: -24,
            duration: 0.25,
            ease: "none",
            onComplete: () => overlay.setAttribute("inert", ""),
            onReverseComplete: () => overlay.removeAttribute("inert"),
          },
          0.75,
        );
        if (tl.scrollTrigger) triggers.push(tl.scrollTrigger as ScrollTrigger);
      }

      triggers.push(
        ScrollTrigger.create({
          trigger: segment,
          start: "top 50%",
          end: "bottom 50%",
          onToggle: (self) => {
            if (self.isActive) setActive(i);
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

        {/* The first laptop sits below the fold here, so without a cue this
            screen reads as the end of the page rather than the start of the
            work. Wordless on purpose: a travelling line says "keep going"
            without another sentence to skim past. */}
        <div className="mt-lg" aria-hidden="true">
          <span className="relative block h-[56px] w-px overflow-hidden bg-hairline">
            <span className="scroll-cue-dot absolute inset-x-0 top-0 block h-[16px] bg-brand" />
          </span>
        </div>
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

          {/* Race-position counter, pinned to the deck. The marks under it are
              real controls: five projects at a screen each, strictly in
              order, meant someone who wanted the fourth had to scroll
              through three they did not ask for. */}
          <div className="pointer-events-none absolute inset-y-0 right-xs z-20 hidden md:block">
            <div className="sticky top-1/2 flex -translate-y-1/2 flex-col items-end">
              <span
                className="text-[40px] font-bold leading-none tracking-[-0.8px] tabular-nums text-brand"
                aria-hidden="true"
              >
                {projects[active].index}
              </span>
              <span
                className="mt-xxxs text-caption-upper uppercase text-muted-soft"
                aria-hidden="true"
              >
                / 0{projects.length}
              </span>

              <nav
                aria-label="Jump to project"
                className="pointer-events-auto mt-sm flex flex-col items-end gap-xxxs"
              >
                {projects.map((project, i) => (
                  <button
                    key={project.slug}
                    type="button"
                    onClick={() => jumpTo(i)}
                    aria-current={i === active ? "true" : undefined}
                    className="group flex items-center gap-xxs py-[5px] pl-xs"
                  >
                    <span
                      className={`whitespace-nowrap text-caption-upper uppercase transition-opacity duration-300 ${
                        i === active
                          ? "text-ink opacity-100"
                          : "text-muted-soft opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                      }`}
                    >
                      {project.name}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`block h-px transition-all duration-300 ${
                        i === active
                          ? "w-[34px] bg-brand"
                          : "w-[16px] bg-muted group-hover:w-[26px] group-hover:bg-body"
                      }`}
                    />
                  </button>
                ))}
              </nav>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/**
 * The only outbound link per project, and it used to be a caption-sized
 * label over a hairline — the action that proves the work is real, styled
 * like a footnote. Now a proper control, bordered in the project's own
 * accent and filling with it on hover. It also carries the whole affordance
 * on touch, where there is no hover state on the laptop to discover.
 */
function VisitLive({ url }: { url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="group pointer-events-auto inline-flex items-center gap-xxs border border-[color:var(--project-accent)] px-sm py-[12px] text-button uppercase text-ink transition-colors duration-300 hover:bg-[color:var(--project-accent)]"
    >
      Visit live
      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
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
const WorkOverlay = memo(function WorkOverlay({ project }: { project: Project }) {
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
      {/* Starts inert (set in Work's layout effect) so hidden overlays stay
          out of the tab order. GSAP flips it alongside the fade. */}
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
            ·<br />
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
          <CountUp
            value={project.stat.value}
            className="block text-[56px] leading-none tracking-[-1.1px] tabular-nums text-ink"
            style={stat}
            triggerClosest="[data-work-segment]"
            start="top 55%"
          />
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
            <VisitLive url={project.url} />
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
              <CountUp
                value={project.stat.value}
                className="block text-[40px] leading-none tracking-[-0.8px] tabular-nums text-ink"
                style={stat}
                triggerClosest="[data-work-segment]"
                start="top 55%"
              />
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
              <VisitLive url={project.url} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
