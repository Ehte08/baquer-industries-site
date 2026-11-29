import { useLayoutEffect, useRef, type ElementType, type ReactNode } from "react";
import { gsap, ScrollTrigger, SplitText } from "@/lib/scroll";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

interface SplitRevealProps {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  /** "load" = play once ready (hero); "scroll" = play on scroll entry */
  trigger?: "load" | "scroll";
  delay?: number;
  stagger?: number;
}

/**
 * Masked per-line SplitText reveal — the signature Awwwards text entrance.
 * Respects prefers-reduced-motion (content simply shows).
 */
export function SplitReveal({
  children,
  as: Tag = "div",
  className,
  trigger = "scroll",
  delay = 0,
  stagger = 0.08,
}: SplitRevealProps) {
  const ref = useRef<HTMLElement>(null);
  const ready = useAppStore((s) => s.ready);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (trigger === "load" && !ready) {
      gsap.set(el, { autoAlpha: 0 });
      return;
    }

    let split: SplitText | null = null;
    let played = false;

    // autoSplit re-splits whenever the element's width or font changes.
    //
    // SplitText freezes line breaks into separate elements at the moment it
    // runs. This paragraph sits in a flex row competing for width with the
    // button group, so its width is still settling then, and a line measured
    // slightly too wide wraps again inside its own box. That is how a single
    // word ends up stranded on its own line. Re-splitting on every layout
    // change is the only reliable fix.
    split = new SplitText(el, {
      type: "lines",
      linesClass: "split-line",
      mask: "lines",
      // Default "auto" writes aria-label onto generic spans/paragraphs,
      // which is prohibited ARIA; line-level splits read fine without it.
      aria: "none",
      autoSplit: true,
      onSplit: (self: SplitText) => {
        // Already revealed: a resize must not replay the entrance, just
        // put the freshly measured lines where they belong.
        if (played) {
          gsap.set(self.lines, { yPercent: 0 });
          return undefined;
        }
        return gsap.from(self.lines, {
          yPercent: 110,
          duration: 1.1,
          ease: "power4.out",
          stagger,
          delay,
          onComplete: () => {
            played = true;
          },
          ...(trigger === "scroll"
            ? {
                scrollTrigger: {
                  trigger: el,
                  start: "top 85%",
                  once: true,
                },
              }
            : {}),
        });
      },
    });

    gsap.set(el, { autoAlpha: 1 });

    return () => {
      split?.revert();
    };
  }, [ready, trigger, delay, stagger]);

  return (
    <Tag ref={ref} className={cn(className)}>
      {children}
    </Tag>
  );
}

/** Re-sync ScrollTrigger after fonts/layout settle. */
export function refreshTriggers() {
  ScrollTrigger.refresh();
}
