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
      "Budget friendly pricing for small businesses. Every project is custom priced.",
    badgeText: "Most popular",
    selectHint: "Pick the one closest to what you need",
    footnote:
      "Every project is quoted on its own.",
    plans: services.map((service) => ({
      id: service.index,
      name: service.name,
      price: service.price ?? "Custom",
      frequency: "/ project",
      description: service.desc,
      features: service.features,
      buttonText: service.cta,
      buttonLink: "#contact",
      isFeatured: Boolean(service.recommended),
      glyph: service.glyph,
      inquiryValue: service.inquiryProject,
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
