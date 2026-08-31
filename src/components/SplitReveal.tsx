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

    const split = new SplitText(el, {
      type: "lines",
      linesClass: "split-line",
      mask: "lines",
      // Default "auto" writes aria-label onto generic spans/paragraphs,
      // which is prohibited ARIA; line-level splits read fine without it.
      aria: "none",
    });
    gsap.set(el, { autoAlpha: 1 });

    const tween = gsap.from(split.lines, {
      yPercent: 110,
      duration: 1.1,
      ease: "power4.out",
      stagger,
      delay,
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

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      split.revert();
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
