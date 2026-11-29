import { useEffect, useRef } from "react";
import { gsap } from "@/lib/scroll";
import { useAppStore } from "@/lib/store";
import { SplitReveal } from "@/components/SplitReveal";
import { MagneticButton } from "@/components/MagneticButton";
import { ServiceGlyph } from "@/components/ui/service-glyph";
import { availabilityLabel } from "@/content/availability";
import { projects } from "@/content/projects";

/**
 * His three services, in his own words, with the schematics the service
 * cards use. These were an 11px line in the dimmest colour in the palette,
 * tucked beside the availability badge and hidden entirely on mobile: the
 * whole offering, set so quietly that most visitors never read it.
 */
const CAPABILITIES = [
  { label: "Web", glyph: "site" },
  { label: "Software", glyph: "app" },
  { label: "ML", glyph: "ml" },
] as const;

export function Hero() {
  const ready = useAppStore((s) => s.ready);
  const metaRef = useRef<HTMLDivElement>(null);
  const leadRef = useRef<HTMLParagraphElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ready) return;
    if (metaRef.current) {
      gsap.fromTo(
        metaRef.current.children,
        { autoAlpha: 0, y: 20 },
        { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, delay: 0.45 },
      );
    }
    if (leadRef.current) {
      gsap.fromTo(
        leadRef.current,
        { autoAlpha: 0, y: 14 },
        { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", delay: 0.9 },
      );
    }
    if (barRef.current) {
      gsap.fromTo(
        barRef.current,
        { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", delay: 1.15 },
      );
    }
  }, [ready]);

  return (
    <section
      id="top"
      className="relative flex min-h-svh flex-col justify-end px-xs pb-[calc(104px+env(safe-area-inset-bottom))] pt-[128px] md:px-lg md:pb-xl"
      aria-label="Intro"
    >
      <div className="max-w-[1280px]">
        <div ref={metaRef} className="mb-md flex items-center gap-sm">
          <span className="invisible inline-flex items-center gap-xxs border border-hairline px-xs py-[6px] text-caption-upper uppercase text-body">
            <span className="h-[6px] w-[6px] animate-pulse rounded-full bg-success" />
            {availabilityLabel()}
          </span>
        </div>

        {/* Always mounted — SplitReveal keeps them invisible (but occupying
            layout) until ready, so the CTA row never reflows on load. */}
        <h1 className="max-w-[16ch] text-[44px] font-medium leading-[1.05] tracking-[-1px] text-ink md:max-w-[11ch] md:text-[56px] md:tracking-[-1.1px] lg:max-w-[16ch] lg:text-display-mega">
          <SplitReveal as="span" trigger="load" delay={0.35} className="block">
            Websites and software, built to put your business in first place.
          </SplitReveal>
        </h1>

        <div className="mt-lg flex flex-col gap-md md:flex-row md:items-end md:justify-between">
          {/* Plain fade, not a per-line mask reveal.
              SplitText freezes line breaks into fixed elements, and this
              paragraph is a flex item that shrinks once the buttons beside
              it finish sizing, so a line measured before that wraps again
              inside its own box and strands a word. Line masks are a display
              type effect anyway; on body copy they add nothing worth that. */}
          <p
            ref={leadRef}
            className="invisible max-w-[42ch] text-pretty text-title-sm text-body"
          >
            Fast, modern websites and custom software for small businesses.
            Built properly, priced so you can say yes.
          </p>
          <div className="flex items-center gap-xs">
            <MagneticButton href="#contact" variant="primary">
              Start your project
            </MagneticButton>
            <MagneticButton href="#work" variant="outline">
              See the work
            </MagneticButton>
          </div>
        </div>

        {/* What he does, shown rather than described, and who he has already
            done it for. The first screen used to carry no proof at all: no
            client names, no count, nothing. It asked a small business owner
            to take an unknown individual entirely on faith, with every
            piece of evidence five screens further down. */}
        <div
          ref={barRef}
          className="invisible mt-xl grid gap-sm border-t border-hairline pt-sm md:grid-cols-[auto_1fr] md:items-start md:gap-lg"
        >
          <div className="flex items-center gap-sm">
            {CAPABILITIES.map((cap) => (
              <div key={cap.label} className="flex items-center gap-xxs">
                <ServiceGlyph
                  kind={cap.glyph}
                  className="h-[20px] w-[28px] shrink-0 stroke-muted"
                />
                <span className="text-caption-upper uppercase text-body">
                  {cap.label}
                </span>
              </div>
            ))}
          </div>

          <div className="md:justify-self-end md:text-right">
            <span className="block text-caption-upper uppercase text-muted">
              Launched for
            </span>
            {/* Five names on desktop. On a phone the hero is already close to
                a full screen, so it stays one line rather than pushing the
                CTAs under the fold. */}
            <span className="mt-xxxs block text-caption-upper uppercase text-body md:hidden">
              Five businesses, all still live
            </span>
            <div className="mt-xxxs hidden flex-wrap gap-x-xs md:flex md:justify-end">
              {projects.map((project) => (
                <span
                  key={project.slug}
                  className="text-caption-upper uppercase text-body"
                >
                  {project.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

    </section>
  );
}
