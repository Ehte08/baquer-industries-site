import { useLayoutEffect, useState } from "react";
import { ScrollTrigger } from "@/lib/scroll";

/**
 * Contiguous ScrollTrigger ranges spanning the whole page, so exactly one
 * nav section is active at any scroll depth. The manifesto rides with the
 * hero and the about section rides with services; the contact footer is a
 * fixed layer, so its range is the end-spacer that reveals it.
 */
const ranges = [
  { id: "top", trigger: "#top", start: "top top", endTrigger: "#work", end: "top 55%" },
  { id: "work", trigger: "#work", start: "top 55%", endTrigger: "#services", end: "top 55%" },
  { id: "services", trigger: "#services", start: "top 55%", endTrigger: "#end-spacer", end: "top 65%" },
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
