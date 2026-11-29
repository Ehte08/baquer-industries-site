import { useLayoutEffect, useState } from "react";
import { ScrollTrigger } from "@/lib/scroll";

/**
 * Contiguous ScrollTrigger ranges spanning the whole page, so exactly one
 * nav section is active at any scroll depth. The contact footer is a fixed
 * layer, so its range is the end-spacer that reveals it.
 *
 * About has its own range now that it is in the nav. It holds the "one
 * person who answers when you call" pitch, which for a one-person studio is
 * the most persuasive thing on the site, and it used to be reachable only
 * by scrolling past it.
 */
const ranges = [
  { id: "top", trigger: "#top", start: "top top", endTrigger: "#work", end: "top 55%" },
  { id: "work", trigger: "#work", start: "top 55%", endTrigger: "#services", end: "top 55%" },
  { id: "services", trigger: "#services", start: "top 55%", endTrigger: "#about", end: "top 55%" },
  { id: "about", trigger: "#about", start: "top 55%", endTrigger: "#end-spacer", end: "top 65%" },
  { id: "contact", trigger: "#end-spacer", start: "top 65%", end: "max" },
];

export function useActiveSection() {
  const [active, setActive] = useState("top");

  useLayoutEffect(() => {
    const triggers = ranges.map(({ id, ...range }) =>
      ScrollTrigger.create({
        ...range,
        onToggle: (self) => self.isActive && setActive(id),
      }),
    );
    return () => triggers.forEach((t) => t.kill());
  }, []);

  return active;
}
