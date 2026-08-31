import { Check } from "lucide-react";
import { scrollToSection } from "@/lib/scroll";
import { cn } from "@/lib/utils";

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
}

/**
 * Pricing tiers modeled on the CoreTherm Aerial pricing section: dark
 * hairline cards on the canvas, the featured tier ringed in Rosso Corsa
 * with a pill badge riding its top border, red checks, and a solid red
 * CTA only on the featured card.
 */
function PricingTier({
  plan,
  badgeText,
}: {
  plan: PricingPlan;
  badgeText: string;
}) {
  const { name, price, frequency, features, buttonText, buttonLink } = plan;
  const featured = Boolean(plan.isFeatured);

  return (
    <div
      className={cn(
        "relative flex w-full max-w-sm flex-col rounded-xl border bg-white/[0.03] p-md md:p-lg",
        featured ? "border-brand" : "border-hairline",
      )}
    >
      {featured && (
        <span className="absolute -top-[15px] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-brand bg-canvas px-xs py-[6px] text-caption-upper uppercase text-brand">
          {badgeText}
        </span>
      )}

      <span className="text-caption-upper uppercase text-muted-soft">
        {name}
      </span>
      <div className="mt-xs flex flex-wrap items-baseline gap-x-xxs">
        <span className="text-[40px] font-bold leading-none tracking-[-0.8px] text-ink">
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
            // Lenis owns scrolling — in-page anchors must go through it
            if (buttonLink.startsWith("#")) {
              e.preventDefault();
              scrollToSection(buttonLink);
            }
          }}
          className={cn(
            "block w-full rounded-lg px-md py-[14px] text-center text-button uppercase transition-colors",
            featured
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

      <div className="mt-xl flex flex-col items-center gap-md md:flex-row md:items-stretch md:justify-center">
        {data.plans.map((plan) => (
          <PricingTier
            key={plan.id}
            plan={plan}
            badgeText={data.badgeText ?? "Most popular"}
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
