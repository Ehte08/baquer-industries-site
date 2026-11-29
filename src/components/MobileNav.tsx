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
 * targets plus the brand-red contact CTA (which also stands in for the
 * StickyCTA, hidden on mobile). Active section is tracked with contiguous
 * ScrollTrigger ranges so exactly one item is lit at any scroll depth.
 *
 * The icons carry labels because a grid and a stack of layers are not
 * conventions anyone recognises: this is the main navigation on the devices
 * most visitors will use, and unlabelled it was asking them to guess and
 * then watch the page jump somewhere. The labels replace the active dot,
 * which has nowhere left to sit.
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
              aria-current={isActive ? "true" : undefined}
              onClick={(e) => {
                e.preventDefault();
                scrollToSection(item.href);
              }}
              className={`flex h-12 w-[56px] flex-col items-center justify-center gap-[4px] rounded-full transition-colors duration-300 ${
                isActive ? "text-ink" : "text-muted-soft"
              }`}
            >
              <item.icon
                className="h-[18px] w-[18px]"
                strokeWidth={isActive ? 2.1 : 1.7}
                aria-hidden="true"
              />
              <span className="text-[9px] font-semibold uppercase leading-none tracking-[0.07em]">
                {item.label}
              </span>
            </a>
          );
        })}
        <a
          href="#contact"
          aria-current={active === "contact" ? "true" : undefined}
          onClick={(e) => {
            e.preventDefault();
            scrollToSection("#contact");
          }}
          className="ml-xxxs flex h-12 w-[56px] flex-col items-center justify-center gap-[4px] rounded-full bg-brand text-ink transition-colors duration-300 active:bg-brand-active"
        >
          <Mail className="h-[18px] w-[18px]" strokeWidth={1.9} aria-hidden="true" />
          <span className="text-[9px] font-semibold uppercase leading-none tracking-[0.07em]">
            Contact
          </span>
        </a>
      </div>
    </nav>
  );
}
