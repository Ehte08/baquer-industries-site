import { lazy, Suspense, useEffect, useLayoutEffect, useState } from "react";
import { destroyScroll, initScroll, ScrollTrigger } from "@/lib/scroll";
import { setSceneReady, setSectionProgress } from "@/lib/store";
import { cn, supportsWebGL } from "@/lib/utils";
import { Navbar } from "@/components/Navbar";
import { MobileNav } from "@/components/MobileNav";
import { Preloader } from "@/components/Preloader";
import { PointerTracker } from "@/components/PointerTracker";
import { Hero } from "@/components/sections/Hero";
import { Manifesto } from "@/components/sections/Manifesto";
import { Work } from "@/components/sections/Work";
import { Services } from "@/components/sections/Services";
import { About } from "@/components/sections/About";
import { ContactFooter } from "@/components/sections/ContactFooter";

// three + r3f are the heaviest chunk — split them out so the preloader
// masks their load instead of blocking first paint.
const SceneCanvas = lazy(() =>
  import("@/three/SceneCanvas").then((m) => ({ default: m.SceneCanvas })),
);

export default function App() {
  const [reducedMotion] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [webgl] = useState(() => supportsWebGL());
  // Reduced-motion users get the static work list too — the laptop
  // choreography is pure motion.
  const workFallback = reducedMotion || !webgl;

  useLayoutEffect(() => {
    initScroll();
    return () => destroyScroll();
  }, []);

  useEffect(() => {
    // No canvas will ever mount — release the preloader gate ourselves.
    if (!webgl) setSceneReady();
  }, [webgl]);

  useLayoutEffect(() => {
    // Contact reveal progress: how far the end-spacer has entered the view.
    const st = ScrollTrigger.create({
      trigger: "#end-spacer",
      start: "top bottom",
      end: "bottom bottom",
      onUpdate: (self) => setSectionProgress("contact", self.progress),
    });
    return () => st.kill();
  }, []);

  useEffect(() => {
    // Re-measure once the variable font is in — SplitText line breaks depend on it.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);

  return (
    <div
      className={cn(
        "grain min-h-svh w-full font-sans text-ink antialiased",
        webgl ? "bg-transparent" : "bg-canvas",
      )}
    >
      <Preloader />
      {webgl && (
        <Suspense fallback={null}>
          <SceneCanvas reducedMotion={reducedMotion} />
        </Suspense>
      )}

      <Navbar />
      <MobileNav />
      <PointerTracker />

      {/* Content layer scrolls above the canvas; the contact footer is the
          fixed curtain underneath, revealed by the end spacer. */}
      <main className="relative z-content">
        <div className="bg-canvas/0">
          <Hero />
          <Manifesto />
          <Work fallback={workFallback} />
          <Services />
          <About />
        </div>
      </main>

      {/* Scrolling past this transparent spacer reveals the fixed footer. */}
      <div id="end-spacer" className="relative z-[1] h-svh" aria-hidden="true" />
      <ContactFooter />
    </div>
  );
}
