import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { setPage, setVelocity } from "@/lib/store";

gsap.registerPlugin(ScrollTrigger, SplitText);

if (import.meta.env.DEV) {
  // Debug handle for inspecting triggers in the console during development
  (window as unknown as Record<string, unknown>).__ST = ScrollTrigger;
}

export let lenis: Lenis | null = null;

/**
 * Single scroll source of truth: Lenis drives scrolling, ScrollTrigger
 * listens to it, gsap's ticker drives Lenis. drei ScrollControls is
 * intentionally NOT used anywhere.
 */
export function initScroll() {
  if (lenis) return lenis;

  lenis = new Lenis({
    lerp: 0.1,
    wheelMultiplier: 1,
    touchMultiplier: 1.5,
  });

  lenis.on("scroll", () => {
    ScrollTrigger.update();
    if (!lenis) return;
    setVelocity(lenis.velocity);
    setPage(lenis.limit > 0 ? lenis.scroll / lenis.limit : 0);
  });

  gsap.ticker.add((time) => {
    lenis?.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  return lenis;
}

export function destroyScroll() {
  lenis?.destroy();
  lenis = null;
  gsap.ticker.lagSmoothing(500, 33);
}

/** Stop/start scrolling (preloader lock). */
export function lockScroll(locked: boolean) {
  if (!lenis) return;
  if (locked) lenis.stop();
  else lenis.start();
}

/**
 * Scroll to a section anchor. The contact footer is a fixed layer — its
 * scroll destination is the transparent end-spacer that reveals it.
 */
export function scrollToSection(href: string) {
  const el = document.querySelector(href === "#contact" ? "#end-spacer" : href);
  if (el && lenis) lenis.scrollTo(el as HTMLElement, { offset: 0, duration: 1.4 });
  else el?.scrollIntoView({ behavior: "smooth" });
}

export { gsap, ScrollTrigger, SplitText };
