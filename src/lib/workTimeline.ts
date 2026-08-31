/**
 * Shared scroll math for the Work section — the DOM (Work.tsx) builds the
 * scroll segments and the 3D layer (Laptops.tsx) positions the laptops from
 * the same constants, so both stay in lockstep.
 *
 * Layout: LEAD viewport-heights of lead-in, SEGMENTS full-height segments,
 * LEAD viewport-heights of lead-out. ScrollTrigger runs the container from
 * "top bottom" to "bottom top", so the scroll span is container + 1 viewport.
 */
export const SEGMENTS = 5;
export const LEAD = 0.2;
export const SPAN = SEGMENTS + 2 * LEAD + 1;

/**
 * World-space distance between neighbouring laptops. The camera sees ~4
 * world-units of height, so 3.2 keeps the next (closed) laptop visible
 * during transitions while only the focal one is on screen when centered.
 */
export const SPACING = 3.2;

/**
 * Continuous focal index for a section progress 0..1 — laptop `i` is dead
 * center in the viewport when the returned value equals `i`.
 */
export function focalIndex(progress: number): number {
  return progress * SPAN - (LEAD + 1);
}
