import { useFrame } from "@react-three/fiber";
import { easing } from "maath";

/**
 * Damped pointer parallax on the camera — the cinematic drift. Scroll-driven
 * object motion lives in HeroObject; the camera itself only breathes with
 * the pointer so DOM/GL alignment stays predictable.
 */
export function CameraRig({ reducedMotion }: { reducedMotion: boolean }) {
  useFrame((state, delta) => {
    if (reducedMotion) return;
    easing.damp3(
      state.camera.position,
      [state.pointer.x * 0.45, state.pointer.y * 0.3, 7],
      0.8,
      delta,
    );
    state.camera.lookAt(0, 0, 0);
  });
  return null;
}
