import { useLayoutEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/scroll";
import { setSectionProgress } from "@/lib/store";

const LINES = [
  "Most business websites are templates wearing a suit.",
  "We build yours like a race car —",
  "every part chosen, every millisecond earned.",
];

/**
 * Pinned manifesto scrub: three lines light up ink-by-ink as you scroll.
 */
export function Manifesto() {
  const pinRef = useRef<HTMLDivElement>(null);
  const linesRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mm = gsap.matchMedia();

    mm.add(
      { desktop: "(min-width: 768px)", mobile: "(max-width: 767px)", reduced: "(prefers-reduced-motion: reduce)" },
      (ctx) => {
        if (!pinRef.current || !linesRef.current) return;
        const lines = Array.from(linesRef.current.children);

        if (ctx.conditions?.reduced) {
          gsap.set(lines, { opacity: 1 });
          return;
        }

        gsap.set(lines, { opacity: 0.18 });
        gsap.to(lines, {
          opacity: 1,
          stagger: 0.35,
          ease: "none",
          scrollTrigger: {
            trigger: pinRef.current,
            start: "top top",
            end: ctx.conditions?.mobile ? "+=120%" : "+=180%",
            pin: true,
            scrub: 0.5,
            onUpdate: (self) => setSectionProgress("manifesto", self.progress),
          },
        });
      },
    );

    return () => mm.revert();
  }, []);

  return (
    <section aria-label="Manifesto">
      <div
        ref={pinRef}
        className="flex min-h-svh flex-col justify-center px-xs md:px-lg"
      >
        <div ref={linesRef} className="max-w-[1100px]">
          {LINES.map((line) => (
            <p
              key={line}
              className="text-[28px] font-medium leading-[1.25] tracking-[-0.3px] text-ink md:text-display-lg lg:text-[44px] lg:leading-[1.2]"
            >
              {line}
            </p>
          ))}
        </div>
      </div>

    </section>
  );
}
