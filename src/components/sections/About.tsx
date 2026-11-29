import { ArrowDown } from "lucide-react";
import { scrollToSection } from "@/lib/scroll";
import { SplitReveal } from "@/components/SplitReveal";
import { CountUp } from "@/components/CountUp";

const STATS = [
  { value: "35+", label: "businesses helped" },
  { value: "5", label: "companies launched" },
  { value: "2×", label: "clients who came back" },
];

export function About() {
  return (
    <section
      id="about"
      aria-label="About"
      className="border-t border-hairline py-xxl"
    >
      <div className="px-xs md:px-lg">
        <SplitReveal
          as="p"
          className="max-w-[1100px] text-[26px] font-medium leading-[1.4] text-ink md:text-display-md md:text-[32px]"
        >
          Baquer Industries is a small company. We design, build and launch
          every project in-house, and we answer when you call. That includes
          the boring crucial parts nobody else mentions.
        </SplitReveal>

        <div className="mt-xl grid grid-cols-1 gap-lg border-t border-hairline pt-xl md:grid-cols-3">
          {STATS.map((stat) => (
            <div key={stat.label}>
              <CountUp
                value={stat.value}
                className="block text-number tabular-nums text-ink"
              />
              <span className="mt-xxs block text-caption-upper uppercase text-muted-soft">
                {stat.label}
              </span>
            </div>
          ))}
        </div>

        {/* The contact footer is a fixed layer revealed by scrolling past an
            invisible spacer, so nothing above it hints that it is coming and
            the page reads as though it might simply end here. This is the
            hint, and it doubles as the way there. */}
        <a
          href="#contact"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection("#contact");
          }}
          className="group mt-xl flex items-center justify-between border-t border-hairline pt-sm"
        >
          <span className="text-caption-upper uppercase text-muted-soft transition-colors duration-300 group-hover:text-ink">
            Start a project
          </span>
          <ArrowDown
            className="h-4 w-4 text-brand transition-transform duration-300 group-hover:translate-y-1"
            aria-hidden="true"
          />
        </a>
      </div>
    </section>
  );
}
