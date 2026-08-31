import { useEffect, useRef } from "react";
import { gsap } from "@/lib/scroll";
import { useAppStore } from "@/lib/store";
import { SplitReveal } from "@/components/SplitReveal";
import { MagneticButton } from "@/components/MagneticButton";

export function Hero() {
  const ready = useAppStore((s) => s.ready);
  const metaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ready || !metaRef.current) return;
    gsap.fromTo(
      metaRef.current.children,
      { autoAlpha: 0, y: 20 },
      { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.1, delay: 1.1 },
    );
  }, [ready]);

  return (
    <section
      id="top"
      className="relative flex min-h-svh flex-col justify-end px-xs pb-xl pt-[128px] md:px-lg"
      aria-label="Intro"
    >
      <div className="max-w-[1280px]">
        <div ref={metaRef} className="mb-md flex items-center gap-sm">
          <span className="invisible inline-flex items-center gap-xxs border border-hairline px-xs py-[6px] text-caption-upper uppercase text-body">
            <span className="h-[6px] w-[6px] animate-pulse rounded-full bg-success" />
            Taking projects — Q3 2026
          </span>
          <span className="invisible hidden text-caption-upper uppercase text-muted-soft md:block">
            Web · Software · ML
          </span>
        </div>

        {/* Always mounted — SplitReveal keeps them invisible (but occupying
            layout) until ready, so the CTA row never reflows on load. */}
        <h1 className="max-w-[16ch] text-[44px] font-medium leading-[1.05] tracking-[-1px] text-ink md:text-[64px] md:tracking-[-1.3px] lg:text-display-mega">
          <SplitReveal as="span" trigger="load" delay={0.35} className="block">
            Websites and software, built to put your business in first place.
          </SplitReveal>
        </h1>

        <div className="mt-lg flex flex-col gap-md md:flex-row md:items-end md:justify-between">
          <SplitReveal
            as="p"
            trigger="load"
            delay={0.9}
            className="max-w-[42ch] text-title-sm text-body"
          >
            Baquer Industries builds fast, modern websites and custom software
            for small businesses — engineered with care, priced to be reasonable.
          </SplitReveal>
          <div className="flex items-center gap-xs">
            <MagneticButton href="#contact" variant="primary">
              Start your project
            </MagneticButton>
            <MagneticButton href="#work" variant="outline">
              See the work
            </MagneticButton>
          </div>
        </div>
      </div>

      <div
        className="pointer-events-none absolute bottom-xs left-1/2 -translate-x-1/2 text-muted-soft"
        aria-hidden="true"
      >
        <svg width="72" height="14" viewBox="0 0 72 14" role="presentation">
          <text
            x="36"
            y="11"
            textAnchor="middle"
            fill="currentColor"
            fontSize="11"
            fontWeight="600"
            letterSpacing="1.1"
            className="font-sans uppercase"
          >
            Scroll
          </text>
        </svg>
      </div>
    </section>
  );
}
