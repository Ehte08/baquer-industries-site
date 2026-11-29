import {
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { Check } from "lucide-react";
import { gsap, scrollToSection, ScrollTrigger } from "@/lib/scroll";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { ServiceGlyph, type ServiceGlyphKind } from "@/components/ui/service-glyph";

export interface PricingPlan {
  id: string;
  name: string;
  price: string;
  frequency: string;
  description?: string;
  features: string[];
  buttonText: string;
  buttonLink: string;
  isFeatured?: boolean;
  /** Schematic drawn at the top of the card. */
  glyph?: ServiceGlyphKind;
  /** Step-one answer this tier implies, carried into the inquiry form. */
  inquiryValue?: string;
}

export interface PricingData {
  /** Small red eyebrow line above the title */
  kicker?: string;
  title: string;
  subtitle: string;
  plans: PricingPlan[];
  /** Muted line under the card row */
  footnote?: string;
  /** Pill label on the featured card's top edge */
  badgeText?: string;
  /** Short line above the cards telling people they are choosable */
  selectHint?: string;
}

/**
 * Pricing tiers modeled on the CoreTherm Aerial pricing section: dark
 * hairline cards on the canvas, the featured tier ringed in the brand red
 * with a pill badge riding its top border, red checks, and a solid red
 * CTA only on the featured card.
 */
function PricingTier({
  plan,
  badgeText,
  selected,
  tabbableWhenNone,
  onSelect,
}: {
  plan: PricingPlan;
  badgeText: string;
  selected: boolean;
  tabbableWhenNone: boolean;
  onSelect: () => void;
}) {
  const { name, price, frequency, features, buttonText, buttonLink } = plan;
  const featured = Boolean(plan.isFeatured);

  // Track the pointer within this card only. Bound to the element rather than
  // the document, so there is no global listener and a card cannot light up
  // while you are over one of its neighbours.
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return; // a tap should not flash it
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--gx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--gy", `${e.clientY - rect.top}px`);
    el.style.setProperty("--glow", "1");
  };

  const onPointerLeave = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty("--glow", "0");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    // Space and Enter are what a selectable control is expected to answer to.
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      onSelect();
    }
  };

  return (
    <div
      role="radio"
      aria-checked={selected}
      tabIndex={selected || tabbableWhenNone ? 0 : -1}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={cn(
        "spotlight relative flex w-full max-w-sm cursor-pointer flex-col rounded-xl border bg-white/[0.03] p-md md:p-lg",
        "transition-[transform,border-color] duration-300 ease-out will-change-transform",
        // The outline is a selection cue, not decoration. Nothing is outlined
        // until the visitor picks one, so hovering stays exploratory.
        //
        // The chosen card also lifts slightly. Transform is used rather than
        // width or padding so the other two do not reflow, and z-10 keeps the
        // lifted card above its neighbours instead of under their edges.
        selected
          ? "z-10 scale-[1.035] border-brand"
          : "scale-100 border-hairline hover:border-ink/25",
      )}
    >
      {featured && (
        <span className="absolute -top-[15px] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-brand bg-canvas px-xs py-[6px] text-caption-upper uppercase text-brand">
          {badgeText}
        </span>
      )}

      {/* A square, not a circle. Sharp corners are the brand signature and
          round shapes are reserved for badges, so an empty square that fills
          on selection reads as "pick one" in this site's own language. */}
      {plan.glyph && (
        <ServiceGlyph
          kind={plan.glyph}
          className={cn(
            "mb-md h-[28px] w-[40px] shrink-0 transition-colors duration-300",
            selected ? "stroke-body-strong" : "stroke-muted",
          )}
        />
      )}

      <div className="flex items-start gap-xs">
        <span
          aria-hidden="true"
          className={cn(
            "mt-[1px] h-[14px] w-[14px] shrink-0 border transition-colors duration-300",
            selected ? "border-brand bg-brand" : "border-hairline",
          )}
        />
        <span className="text-caption-upper uppercase text-muted-soft">
          {name}
        </span>
      </div>
      <div className="mt-xs flex flex-wrap items-baseline gap-x-xxs">
        <span className="whitespace-nowrap text-[32px] font-bold leading-none tracking-[-0.8px] text-ink md:text-[40px]">
          {price}
        </span>
        <span className="text-body-sm text-muted-soft">{frequency}</span>
      </div>

      <ul className="mt-md space-y-xs">
        {features.map((feature) => (
          <li
            key={feature}
            className="flex items-start gap-xs text-body-md text-body"
          >
            <Check
              className="mt-[2px] h-4 w-4 shrink-0 text-brand"
              aria-hidden="true"
            />
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-lg">
        <a
          href={buttonLink}
          onClick={(e) => {
            e.stopPropagation(); // the card behind it is clickable too
            // Lenis owns scrolling — in-page anchors must go through it
            if (buttonLink.startsWith("#")) {
              e.preventDefault();
              scrollToSection(buttonLink);
            }
          }}
          className={cn(
            "block w-full rounded-lg px-md py-[14px] text-center text-button uppercase transition-colors",
            selected
              ? "bg-brand text-ink hover:bg-brand-hover"
              : "border border-hairline text-ink hover:border-ink/40",
          )}
        >
          {buttonText}
        </a>
      </div>
    </div>
  );
}

export default function PricingSection({ data }: { data: PricingData }) {
  // Nothing is selected to begin with, so a visitor can hover across all
  // three and compare before committing to one.
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const setPickedService = useAppStore((s) => s.setPickedService);
  const rowRef = useRef<HTMLDivElement>(null);

  // The section that asks for money was the one with no choreography: the
  // cards were fully formed on arrival in a page built on scroll. Staggered
  // so they read left to right, which is the order the price ladder runs in.
  useLayoutEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = Array.from(row.children) as HTMLElement[];
    // The trigger belongs on the tween, not beside it. A paused gsap.from
    // applies its start values immediately and then depends on something
    // else to press play, so one trigger that does not fire leaves the
    // cards hidden at full height for good. Attached, GSAP owns the
    // lifecycle and plays it even when the row is already in view.
    const tween = gsap.fromTo(
      cards,
      { autoAlpha: 0, y: 28 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.09,
        scrollTrigger: { trigger: row, start: "top 85%", once: true },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      // Never leave them mid-animation if this unmounts early.
      gsap.set(cards, { clearProps: "visibility,opacity,transform" });
    };
  }, []);

  return (
    <div>
      <div className="mx-auto max-w-[720px] text-center">
        {data.kicker && (
          <span className="mb-xs block text-caption-upper uppercase text-brand">
            {data.kicker}
          </span>
        )}
        <h2 className="text-display-lg text-ink md:text-display-xl">
          {data.title}
        </h2>
        <p className="mt-xs text-body-md text-body">{data.subtitle}</p>
      </div>

      {data.selectHint && (
        <p className="mt-lg text-center text-caption-upper uppercase text-muted-soft">
          {data.selectHint}
        </p>
      )}

      <div
        role="radiogroup"
        aria-label="Choose a service"
        ref={rowRef}
        className="mt-md flex flex-col items-center gap-md md:flex-row md:items-stretch md:justify-center"
      >
        {data.plans.map((plan, i) => (
          <PricingTier
            key={plan.id}
            plan={plan}
            badgeText={data.badgeText ?? "Most popular"}
            selected={selectedId === plan.id}
            // Before anything is chosen the first card carries the tab stop,
            // so the group is one stop rather than three. Once something is
            // chosen, that card takes it instead.
            tabbableWhenNone={selectedId === null && i === 0}
            onSelect={() => {
              setSelectedId(plan.id);
              // Picking a tier pre-answers the form's first question, so the
              // choice is a shortcut rather than a highlight that does
              // nothing. This was his own question about the cards.
              if (plan.inquiryValue) setPickedService(plan.inquiryValue);
            }}
          />
        ))}
      </div>

      {data.footnote && (
        <p className="mt-lg text-center text-body-sm text-muted-soft">
          {data.footnote}
        </p>
      )}
    </div>
  );
}
