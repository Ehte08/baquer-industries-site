import { useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/scroll";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

interface MarqueeProps {
  items: string[];
  className?: string;
  /** base speed in px/s */
  speed?: number;
}

/**
 * Velocity-linked marquee: constant drift whose direction and rate lean
 * into scroll velocity. Duplicated track for a seamless loop.
 */
export function Marquee({ items, className, speed = 60 }: MarqueeProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let x = 0;
    const half = () => track.scrollWidth / 2;

    const tick = (_t: number, delta: number) => {
      const dt = delta / 1000;
      // Lean into scroll velocity: throwing the page speeds the drift
      const boost = 1 + Math.min(Math.abs(useAppStore.getState().velocity) / 30, 3);
      x -= speed * boost * dt;
      const h = half();
      if (h > 0 && -x >= h) x += h;
      track.style.transform = `translate3d(${x}px,0,0)`;
    };

    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [speed]);

  const row = items.join("  ·  ");

  return (
    <div className={cn("overflow-hidden whitespace-nowrap", className)} aria-hidden="true">
      <div ref={trackRef} className="inline-flex will-change-transform">
        <span className="pr-lg">{row}  ·  </span>
        <span className="pr-lg">{row}  ·  </span>
      </div>
    </div>
  );
}
