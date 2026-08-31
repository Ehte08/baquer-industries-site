import { useEffect, useRef, useState } from "react";
import { gsap, lockScroll } from "@/lib/scroll";
import { useAppStore } from "@/lib/store";

const WORDS = ["Hello", "Bonjour", "Ciao", "Olà", "やあ", "Hallå", "Guten tag", "Hallo"];
const FIRST_WORD_MS = 900;
const WORD_MS = 180;
const WORDS_DONE_MS = FIRST_WORD_MS + (WORDS.length - 1) * WORD_MS + 250;
const MAX_WAIT_MS = 2800;

const CURVE_BULGED = "M0 0 Q50 100 100 0 Z";
const CURVE_FLAT = "M0 0 Q50 0 100 0 Z";

/**
 * Words preloader — multilingual greetings cycle on a dark curtain, then the
 * curtain slides up with a curved bottom edge that flattens on exit
 * (dennissnellenberg.com-style). Exits once the word cycle has played AND the
 * lazy-loaded WebGL canvas reports its first frame (store.sceneReady) — or at
 * the hard cap, whichever comes first. Deliberately does NOT import
 * drei/three: that would pull the entire 3D bundle into the first paint chunk.
 */
export function Preloader() {
  const setReady = useAppStore((s) => s.setReady);
  const rootRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLParagraphElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const curveRef = useRef<SVGPathElement>(null);
  const [done, setDone] = useState(false);
  const finished = useRef(false);

  useEffect(() => {
    lockScroll(true);
    const start = performance.now();

    gsap.fromTo(
      wordRef.current,
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.4, delay: 0.15, ease: "power2.out" },
    );

    const timeouts = WORDS.slice(1).map((word, i) =>
      window.setTimeout(() => {
        if (textRef.current) textRef.current.textContent = word;
      }, FIRST_WORD_MS + i * WORD_MS),
    );

    const finish = () => {
      if (finished.current) return;
      finished.current = true;
      const tl = gsap.timeline({
        onComplete: () => {
          lockScroll(false);
          setReady(true);
          setDone(true);
        },
      });
      // Curtain rides up while the curved bottom edge lags behind and
      // flattens — the "drag" that sells the effect.
      tl.to(rootRef.current, { yPercent: -100, duration: 0.8, ease: "power3.inOut" }, 0)
        .to(curveRef.current, { attr: { d: CURVE_FLAT }, duration: 0.65, ease: "power3.inOut" }, 0.15);
    };

    const gate = window.setInterval(() => {
      const elapsed = performance.now() - start;
      if (elapsed < WORDS_DONE_MS) return;
      if (useAppStore.getState().sceneReady || elapsed >= MAX_WAIT_MS) finish();
    }, 100);

    return () => {
      timeouts.forEach(clearTimeout);
      clearInterval(gate);
    };
  }, [setReady]);

  if (done) return null;

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-preloader flex items-center justify-center bg-[#101010]"
      aria-label="Loading"
      role="status"
    >
      <p
        ref={wordRef}
        className="invisible text-[36px] font-medium text-ink md:text-[44px]"
        aria-hidden="true"
      >
        <span ref={textRef}>{WORDS[0]}</span>
      </p>
      <svg
        className="absolute left-0 top-full h-[300px] w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path ref={curveRef} d={CURVE_BULGED} fill="#101010" />
      </svg>
    </div>
  );
}
