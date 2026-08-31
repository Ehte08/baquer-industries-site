import { useRef, type ReactNode } from "react";
import { gsap, lenis } from "@/lib/scroll";
import { cn } from "@/lib/utils";

interface MagneticButtonProps {
  children: ReactNode;
  href?: string;
  type?: "button" | "submit";
  variant?: "primary" | "outline";
  className?: string;
  external?: boolean;
}

/**
 * Magnetic CTA — the element leans toward the cursor inside its hit area
 * and springs back on leave. Sharp 0px corners, uppercase tracked label
 * per the design system. Pointer-fine only; taps are unaffected.
 */
export function MagneticButton({
  children,
  href,
  type,
  variant = "primary",
  className,
  external,
}: MagneticButtonProps) {
  const ref = useRef<HTMLElement>(null);

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    gsap.to(el, { x: x * 0.3, y: y * 0.4, duration: 0.4, ease: "power3.out" });
  };

  const onLeave = () => {
    if (!ref.current) return;
    gsap.to(ref.current, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.4)" });
  };

  const onClick = (e: React.MouseEvent) => {
    if (href?.startsWith("#")) {
      e.preventDefault();
      // #contact lives in a fixed footer revealed by the end-spacer
      const el = document.querySelector(href === "#contact" ? "#end-spacer" : href);
      if (el && lenis) lenis.scrollTo(el as HTMLElement, { duration: 1.4 });
      else el?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const classes = cn(
    "inline-block select-none px-md py-[15px] text-button uppercase transition-colors duration-300",
    variant === "primary" && "bg-brand text-ink hover:bg-brand-active",
    variant === "outline" && "border border-ink/40 text-ink hover:border-ink",
    className,
  );

  if (href) {
    return (
      <a
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={href}
        onClick={onClick}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        className={classes}
        {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type={type ?? "button"}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={classes}
    >
      {children}
    </button>
  );
}
