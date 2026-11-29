import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from "react";
import { gsap, lenis, scrollToSection } from "@/lib/scroll";
import { useAppStore } from "@/lib/store";
import { useActiveSection } from "@/lib/useActiveSection";
import type { NavLogo3DHandle } from "@/three/NavLogo3D";

// Shares the split-out three/r3f chunk with SceneCanvas — a static import
// here would drag the whole 3D stack into the first-paint bundle.
const NavLogo3D = lazy(() =>
  import("@/three/NavLogo3D").then((m) => ({ default: m.NavLogo3D })),
);

const logoGlyph = (
  <span className="text-title-md font-bold leading-none text-brand" aria-hidden="true">
    B
  </span>
);

const items = [
  { id: "work", label: "Work", href: "#work" },
  { id: "services", label: "Services", href: "#services" },
  { id: "about", label: "About", href: "#about" },
];

const EASE = "power3.out";

/**
 * Desktop-only pill nav (adapted from React Bits' PillNav) — below md the
 * MobileNav floating bar takes over. On hover a brand-red circle floods the
 * pill from beneath while the resting label rides out and a white one rides
 * in; the circle radius is computed so its arc exactly covers the pill.
 */
export function Navbar() {
  const ref = useRef<HTMLElement>(null);
  const circleRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const tlRefs = useRef<Array<gsap.core.Timeline | null>>([]);
  const activeTweenRefs = useRef<Array<gsap.core.Tween | null>>([]);
  const logoRef = useRef<NavLogo3DHandle>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const ready = useAppStore((s) => s.ready);
  const active = useActiveSection();

  // Page depth along the pill's bottom edge. The nav faded in once and then
  // sat inert for the remaining nine screens, which is a waste of the only
  // element on the page that is always on screen. Driven off the gsap ticker
  // because `page` is mutated without a render, by design.
  useEffect(() => {
    const el = progressRef.current;
    if (!el) return;
    const tick = () => {
      el.style.transform = `scaleX(${useAppStore.getState().page.toFixed(4)})`;
    };
    tick();
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);

  useEffect(() => {
    if (!ready || !ref.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(ref.current, { autoAlpha: 1 });
      return;
    }
    gsap.fromTo(
      ref.current,
      { y: -24, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.9, ease: EASE, delay: 0.4 },
    );
  }, [ready]);

  useLayoutEffect(() => {
    const layout = () => {
      circleRefs.current.forEach((circle, i) => {
        const pill = circle?.parentElement;
        if (!circle || !pill) return;

        // Circle sized so that, anchored below the pill, its arc spans the
        // full pill width once scaled up: R from the chord/sagitta relation.
        const { width: w, height: h } = pill.getBoundingClientRect();
        const R = ((w * w) / 4 + h * h) / (2 * h);
        const D = Math.ceil(2 * R) + 2;
        const delta = Math.ceil(R - Math.sqrt(Math.max(0, R * R - (w * w) / 4))) + 1;

        circle.style.width = `${D}px`;
        circle.style.height = `${D}px`;
        circle.style.bottom = `-${delta}px`;

        gsap.set(circle, {
          xPercent: -50,
          scale: 0,
          transformOrigin: `50% ${D - delta}px`,
        });

        const label = pill.querySelector<HTMLElement>("[data-pill-label]");
        const hoverLabel = pill.querySelector<HTMLElement>("[data-pill-label-hover]");
        if (label) gsap.set(label, { y: 0 });
        if (hoverLabel) gsap.set(hoverLabel, { y: h + 12, opacity: 0 });

        tlRefs.current[i]?.kill();
        const tl = gsap.timeline({ paused: true });
        tl.to(circle, { scale: 1.2, xPercent: -50, duration: 2, ease: EASE, overwrite: "auto" }, 0);
        if (label) tl.to(label, { y: -(h + 8), duration: 2, ease: EASE, overwrite: "auto" }, 0);
        if (hoverLabel) tl.to(hoverLabel, { y: 0, opacity: 1, duration: 2, ease: EASE, overwrite: "auto" }, 0);
        tlRefs.current[i] = tl;
      });
    };

    layout();
    window.addEventListener("resize", layout);
    document.fonts?.ready.then(layout).catch(() => {});
    return () => window.removeEventListener("resize", layout);
  }, []);

  const hoverTo = (i: number, progress: number, duration: number) => {
    const tl = tlRefs.current[i];
    if (!tl || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    activeTweenRefs.current[i]?.kill();
    activeTweenRefs.current[i] = tl.tweenTo(progress * tl.duration(), {
      duration,
      ease: EASE,
      overwrite: "auto",
    });
  };

  const handleLogoEnter = () => {
    logoRef.current?.spin();
  };

  return (
    <header
      ref={ref}
      className="pointer-events-none invisible fixed inset-x-0 top-xs z-nav hidden justify-center md:flex"
    >
      <nav
        aria-label="Main"
        className="pointer-events-auto relative flex items-center gap-xxxs rounded-full border border-hairline/60 bg-canvas/70 p-xxs shadow-[0_8px_32px_rgba(0,0,0,0.4)] backdrop-blur-md"
      >
        {/* Inset from the ends so the line stays inside the pill's curve. */}
        <span
          ref={progressRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[26px] bottom-[3px] h-px origin-left bg-brand"
          style={{ transform: "scaleX(0)" }}
        />
        <a
          href="#top"
          aria-label="Baquer Industries, back to top"
          onMouseEnter={handleLogoEnter}
          onClick={(e) => {
            e.preventDefault();
            lenis?.scrollTo(0, { duration: 1.4 });
          }}
          className="relative grid h-11 w-11 place-items-center overflow-hidden rounded-full bg-canvas-elevated"
        >
          <Suspense fallback={logoGlyph}>
            <NavLogo3D ref={logoRef} />
          </Suspense>
        </a>

        {items.map((item, i) => {
          const isActive = active === item.id;
          return (
            <a
              key={item.id}
              href={item.href}
              aria-current={isActive ? "true" : undefined}
              onMouseEnter={() => hoverTo(i, 1, 0.3)}
              onMouseLeave={() => hoverTo(i, 0, 0.2)}
              onClick={(e) => {
                e.preventDefault();
                scrollToSection(item.href);
              }}
              className="relative inline-flex h-11 items-center overflow-hidden rounded-full px-sm text-nav-link uppercase"
            >
              <span
                ref={(el) => {
                  circleRefs.current[i] = el;
                }}
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-1/2 z-[1] block rounded-full bg-brand will-change-transform"
              />
              <span className="relative z-[2] inline-block leading-none">
                <span
                  data-pill-label
                  className={`relative z-[2] inline-block leading-none transition-colors duration-300 will-change-transform ${
                    isActive ? "text-ink" : "text-body"
                  }`}
                >
                  {item.label}
                </span>
                <span
                  data-pill-label-hover
                  aria-hidden="true"
                  className="absolute left-0 top-0 z-[3] inline-block leading-none text-ink will-change-transform"
                >
                  {item.label}
                </span>
              </span>
              <span
                aria-hidden="true"
                className={`absolute bottom-[5px] left-1/2 h-[4px] w-[4px] -translate-x-1/2 rounded-full bg-brand transition-all duration-300 ${
                  isActive ? "scale-100 opacity-100" : "scale-0 opacity-0"
                }`}
              />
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
          className="ml-xxxs inline-flex h-11 items-center rounded-full bg-brand px-sm text-nav-link uppercase text-ink transition-colors duration-300 hover:bg-brand-active"
        >
          Contact
        </a>
      </nav>
    </header>
  );
}
