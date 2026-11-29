import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { gsap } from "@/lib/scroll";

/**
 * A number that climbs to its value when it arrives.
 *
 * The outcome stats are the most persuasive facts on the page and every one
 * of them used to fade in exactly like body copy. A number that counts asks
 * to be read; a number that appears gets skimmed past with the paragraph it
 * is sitting next to.
 *
 * Takes the value as it is written ("90%", "2×", "35+") and animates only the
 * numeric part, so the unit never flickers through nonsense on the way up.
 */

/** prefix / number / suffix, e.g. "" + "90" + "%" */
const PARTS = /^(\D*?)(\d+(?:[.,]\d+)?)(.*)$/s;

const COUNT_MS = 1.1;

interface CountUpProps {
  value: string;
  className?: string;
  style?: CSSProperties;
  /**
   * Trigger on the closest ancestor matching this selector rather than on the
   * number itself. The work stats sit inside an overlay that is invisible
   * until its segment is centred, so watching the number would spend the
   * count behind an opacity of 0.
   */
  triggerClosest?: string;
  /** ScrollTrigger start, for when the default does not suit the layout. */
  start?: string;
}

export function CountUp({
  value,
  className,
  style,
  triggerClosest,
  start = "top 85%",
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);

  // Layout effect, not an effect: this writes the zero state, and doing it
  // after paint would show the final number for a frame first.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const parts = PARTS.exec(value);
    if (!parts) return;
    const [, prefix, digits, suffix] = parts;
    const target = Number(digits.replace(",", "."));
    // Nothing to count to, and "0 developer hours" is a real stat here.
    if (!Number.isFinite(target) || target === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const decimals = (digits.split(/[.,]/)[1] ?? "").length;
    const counter = { n: 0 };
    const render = () => {
      el.textContent = prefix + counter.n.toFixed(decimals) + suffix;
    };
    render();

    const trigger = triggerClosest
      ? (el.closest(triggerClosest) as HTMLElement | null) ?? el
      : el;

    // Trigger attached to the tween rather than a separate one that presses
    // play. A stat stranded at 0 by a trigger that never fired is worse
    // than no count at all: it reads as a real, wrong number.
    const tween = gsap.to(counter, {
      n: target,
      duration: COUNT_MS,
      ease: "power2.out",
      onUpdate: render,
      scrollTrigger: { trigger, start, once: true },
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      // Leave the real value behind, so a remount never strands a 0.
      el.textContent = value;
    };
  }, [value, triggerClosest, start]);

  return (
    <span ref={ref} className={className} style={style}>
      {value}
    </span>
  );
}
