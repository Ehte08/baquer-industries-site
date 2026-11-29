import { useEffect, useRef, useState } from "react";
import { lockScroll } from "@/lib/scroll";
import { useAppStore } from "@/lib/store";

/**
 * The wordmark is the loader.
 *
 * BAQUER and INDUSTRIES part at the join, the counter lives in the gap they
 * leave, and the window opening between them is the real page. At 100 the
 * window is the whole viewport, so nothing fades, lifts or unmounts: what you
 * were looking at simply is the site.
 *
 * Four panels retract rather than the page being clipped. clip-path on an
 * ancestor makes it a containing block for position:fixed descendants, which
 * would break the WebGL canvas, the nav and the contact footer curtain at
 * once. Four rectangles pulling back from the centre look identical and touch
 * nothing.
 *
 * Deliberately imports nothing from three or drei. This exists to cover that
 * download; needing it would defeat the point.
 */

/**
 * Timeline position the ramp climbs to, then waits for the canvas at. Chosen
 * so the counter reads about 70 during a wait: the counter shows the eased
 * value, not this one.
 */
const HOLD_AT = 0.58;
/** How long the ramp takes to get there. */
const RAMP_MS = 620;
/** Never hold the visitor longer than this, even if the canvas is slow. */
const MAX_WAIT_MS = 3500;
/** The run home once the canvas reports in. */
const FINISH_MS = 420;
/** Open enough that another frame would not show anything new. */
const LANDED = 0.999;

/** Slow start, quick exit, the way the reference moves. */
const ease = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function SplitLoader() {
  const setReady = useAppStore((s) => s.setReady);
  const [done, setDone] = useState(false);

  const leftRef = useRef<HTMLSpanElement>(null);
  const rightRef = useRef<HTMLSpanElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const tRef = useRef<HTMLDivElement>(null);
  const bRef = useRef<HTMLDivElement>(null);
  const lRef = useRef<HTMLDivElement>(null);
  const rRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    lockScroll(true);
    const start = performance.now();
    let raf = 0;
    let finishedAt: number | null = null;
    let released = false;

    // takes the eased value, not the raw timeline position: the counter rides
    // the same curve as the window so the number and the opening land together
    const draw = (e: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;

      // the halves part, and the gap they leave is the counter slot
      const gap = e * Math.min(210, w * 0.17);
      // past three quarters they are shoved off the edges entirely
      const push = Math.max(0, (e - 0.72) / 0.28) * w * 0.62;

      if (leftRef.current)
        leftRef.current.style.transform = `translateX(${(-gap / 2 - push).toFixed(1)}px)`;
      if (rightRef.current)
        rightRef.current.style.transform = `translateX(${(gap / 2 + push).toFixed(1)}px)`;
      if (countRef.current) {
        countRef.current.style.width = `${gap.toFixed(1)}px`;
        countRef.current.style.opacity = String(
          Math.max(0, 1 - Math.max(0, (e - 0.72) / 0.28) * 2.2),
        );
        countRef.current.textContent = String(Math.round(e * 100)).padStart(2, "0");
      }

      // the window grows from the centre at the same rate as the gap
      const halfW = (e * w) / 2;
      const halfH = (e * h) / 2;
      if (tRef.current) tRef.current.style.height = `${(h / 2 - halfH).toFixed(1)}px`;
      if (bRef.current) bRef.current.style.height = `${(h / 2 - halfH).toFixed(1)}px`;
      if (lRef.current) {
        lRef.current.style.width = `${(w / 2 - halfW).toFixed(1)}px`;
        lRef.current.style.top = `${(h / 2 - halfH).toFixed(1)}px`;
        lRef.current.style.bottom = `${(h / 2 - halfH).toFixed(1)}px`;
      }
      if (rRef.current) {
        rRef.current.style.width = `${(w / 2 - halfW).toFixed(1)}px`;
        rRef.current.style.top = `${(h / 2 - halfH).toFixed(1)}px`;
        rRef.current.style.bottom = `${(h / 2 - halfH).toFixed(1)}px`;
      }
    };

    const tick = (now: number) => {
      const elapsed = now - start;
      const sceneReady = useAppStore.getState().sceneReady;
      const timedOut = elapsed >= MAX_WAIT_MS;

      let p: number;
      if (finishedAt === null) {
        const ramp = Math.min(HOLD_AT, (elapsed / RAMP_MS) * HOLD_AT);
        // sit at the hold point until the canvas has actually drawn a frame
        if (ramp >= HOLD_AT && (sceneReady || timedOut)) finishedAt = now;
        p = ramp;
      } else {
        p = HOLD_AT + (1 - HOLD_AT) * Math.min(1, (now - finishedAt) / FINISH_MS);
      }

      const e = ease(p);
      draw(e);

      // hand the page over while the window is still opening, so the hero's
      // own entrance plays inside the opening rather than queueing behind it
      if (!released && e > 0.6) {
        released = true;
        setReady(true);
        lockScroll(false);
      }

      // stop as soon as the window is actually open. Running the counter out
      // to a round 100 past that point is a fifth of a second of nothing.
      if (e < LANDED) raf = requestAnimationFrame(tick);
      else {
        draw(1);
        setDone(true);
      }
    };

    draw(0);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      lockScroll(false);
    };
  }, [setReady]);

  if (done) return null;

  const panel = "fixed bg-[#101010]";

  return (
    <div
      className="fixed inset-0 z-preloader"
      role="status"
      aria-label="Loading"
    >
      <div ref={tRef} className={`${panel} inset-x-0 top-0`} />
      <div ref={bRef} className={`${panel} inset-x-0 bottom-0`} />
      <div ref={lRef} className={`${panel} left-0`} />
      <div ref={rRef} className={`${panel} right-0`} />

      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        <div className="flex items-center" aria-hidden="true">
          <span
            ref={leftRef}
            className="whitespace-nowrap text-[clamp(20px,5.2vw,62px)] font-medium tracking-[-0.02em] text-ink will-change-transform"
          >
            BAQUER
          </span>
          <span
            ref={countRef}
            className="overflow-hidden whitespace-nowrap text-center text-caption-upper uppercase tabular-nums text-brand will-change-[width]"
            style={{ width: 0 }}
          >
            00
          </span>
          <span
            ref={rightRef}
            className="whitespace-nowrap text-[clamp(20px,5.2vw,62px)] font-medium tracking-[-0.02em] text-ink will-change-transform"
          >
            INDUSTRIES
          </span>
        </div>
      </div>
    </div>
  );
}
