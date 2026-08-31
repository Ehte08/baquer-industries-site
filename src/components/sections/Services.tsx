import { services } from "@/content/projects";
import PricingSection, { type PricingData } from "@/components/ui/pricing-tiers";

/**
 * Services as pricing tiers — no dollar figures, every engagement is scoped
 * to the project, so the price slot reads "Custom / project". The
 * recommended tier (websites & landing pages) is the featured card.
 */
export function Services() {
  const pricingData: PricingData = {
    title: "Three ways we put businesses ahead.",
    subtitle:
      "No fixed price list — every engagement is scoped and quoted to the project. Pick the lane, tell us what you're building.",
    badgeText: "Most popular",
    footnote:
      "Every engagement is custom-quoted. You own everything at handoff — domain, code, and content.",
    plans: services.map((service) => ({
      id: service.index,
      name: service.name,
      price: "Custom",
      frequency: "/ project",
      description: service.desc,
      features: service.features,
      buttonText: service.cta,
      buttonLink: "#contact",
      isFeatured: Boolean(service.recommended),
    })),
  };

  return (
    <section
      id="services"
      aria-label="Services"
      className="border-t border-hairline px-xs pb-super pt-xxl md:px-lg"
    >
      <PricingSection data={pricingData} />
    </section>
  );
}
