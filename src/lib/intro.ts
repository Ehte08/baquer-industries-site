/**
 * Decides whether the intro video plays on this page load.
 *
 * It plays for a visitor who has not seen it recently. Once it has started,
 * the time is stored, and any load inside the window below skips it, so
 * refreshing, opening another tab or coming back a few minutes later goes
 * straight to the site. After the window has passed it plays again.
 *
 * Storage can be unavailable (private windows, blocked site data). In that
 * case nothing is remembered and it simply plays on each fresh load; it never
 * throws.
 */
const STORAGE_KEY = "baquer:intro-seen-at";

/** How long after the intro starts that it stays skipped. */
export const INTRO_WINDOW_MS = 30 * 60 * 1000;

/** Crawlers and automated checkers should get the site, not a 30 second video. */
const BOT_UA = /bot|crawl|spider|slurp|lighthouse|headless|prerender|facebookexternalhit/i;

export function shouldPlayIntro(): boolean {
  if (typeof window === "undefined") return false;
  if (BOT_UA.test(navigator.userAgent)) return false;
  // Same rule the rest of the site follows for reduced motion.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    const last = Number(window.localStorage.getItem(STORAGE_KEY));
    if (last && Date.now() - last < INTRO_WINDOW_MS) return false;
  } catch {
    /* storage unavailable: play it */
  }
  return true;
}

/** Call when the intro starts, so a reload mid-video does not replay it. */
export function markIntroSeen(): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(Date.now()));
  } catch {
    /* storage unavailable: nothing to remember */
  }
}
