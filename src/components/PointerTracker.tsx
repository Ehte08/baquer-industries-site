import { useEffect } from "react";
import { setPointer } from "@/lib/store";

/**
 * Headless pointer tracking — feeds the normalized pointer position to the
 * store for the WebGL parallax (CameraRig / HeroObject). Renders nothing;
 * the system cursor is used as-is.
 */
export function PointerTracker() {
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      setPointer(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1,
      );
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return null;
}
