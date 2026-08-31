import { useEffect, useRef } from "react";
import { Home, LayoutGrid, Layers, Mail } from "lucide-react";
import { gsap, scrollToSection } from "@/lib/scroll";
import { useAppStore } from "@/lib/store";
import { useActiveSection } from "@/lib/useActiveSection";

const items = [
  { id: "top", label: "Home", href: "#top", icon: Home },
  { id: "work", label: "Work", href: "#work", icon: LayoutGrid },
  { id: "services", label: "Services", href: "#services", icon: Layers },
] as const;

/**
 * Mobile-only floating bottom nav. Replaces the header below md: thumb-reach
 * icon targets plus the brand-red contact CTA (which also stands in for the
 * StickyCTA, hidden on mobile). Active section is tracked with contiguous
 * ScrollTrigger ranges so exactly one item is lit at any scroll depth.
 */
export function MobileNav() {
  const ref = useRef<HTMLElement>(null);
  const active = useActiveSection();
  const ready = useAppStore((s) => s.ready);

  useEffect(() => {
    if (!ready || !ref.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(ref.current, { autoAlpha: 1 });
      return;
    }
    gsap.fromTo(
      ref.current,
      { y: 24, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.9, ease: "power3.out", delay: 0.5 },
    );
  }, [ready]);

  return (
    <nav
      ref={ref}
      aria-label="Main"
      className="pointer-events-none invisible fixed inset-x-0 bottom-[max(16px,env(safe-area-inset-bottom))] z-nav flex justify-center md:hidden"
    >
      <div className="pointer-events-auto flex items-center gap-xxxs rounded-full border border-hairline/60 bg-canvas/80 p-xxs shadow-[0_8px_32px_rgba(0,0,0,0.5)] backdrop-blur-md">
        {items.map((item) => {
          const isActive = active === item.id;
          return (
            <a
              key={item.id}
              href={item.href}
              aria-label={item.label}
              aria-current={isActive ? "true" : undefined}
              onClick={(e) => {
                e.preventDefault();
                scrollToSection(item.href);
              }}
              className={`relative grid h-11 w-11 place-items-center rounded-full transition-colors duration-300 ${
                isActive ? "text-ink" : "text-muted-soft"
              }`}
            >
              <item.icon className="h-5 w-5" strokeWidth={isActive ? 2.1 : 1.7} />
              <span
                aria-hidden="true"
                className={`absolute bottom-[5px] h-[4px] w-[4px] rounded-full bg-brand transition-all duration-300 ${
                  isActive ? "scale-100 opacity-100" : "scale-0 opacity-0"
                }`}
              />
            </a>
          );
        })}
        <a
          href="#contact"
          aria-label="Contact"
          aria-current={active === "contact" ? "true" : undefined}
          onClick={(e) => {
            e.preventDefault();
            scrollToSection("#contact");
          }}
          className="ml-xxxs grid h-11 w-11 place-items-center rounded-full bg-brand text-ink transition-colors duration-300 active:bg-brand-active"
        >
          <Mail className="h-5 w-5" strokeWidth={1.9} />
        </a>
      </div>
    </nav>
  );
}
