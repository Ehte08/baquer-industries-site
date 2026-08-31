import { SplitReveal } from "@/components/SplitReveal";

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
          Baquer Industries is the studio of Ehteshaam Baquer — engineer,
          designer, and the person who answers when you call. Every project is
          built in-house, end to end: design, code, launch, and the boring
          crucial parts nobody else mentions.
        </SplitReveal>

        <div className="mt-xl grid grid-cols-1 gap-lg border-t border-hairline pt-xl md:grid-cols-3">
          {STATS.map((stat) => (
            <div key={stat.label}>
              <span className="block text-number text-ink">{stat.value}</span>
              <span className="mt-xxs block text-caption-upper uppercase text-muted-soft">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
