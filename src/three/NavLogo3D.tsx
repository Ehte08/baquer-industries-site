import {
  forwardRef,
  Suspense,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Center, Text3D } from "@react-three/drei";
import { easing } from "maath";
import type { Group } from "three";
import { supportsWebGL } from "@/lib/utils";

export type NavLogo3DHandle = {
  /** Kick off one full 360° spin (accumulates if re-hovered mid-spin). */
  spin: () => void;
};

type SpinRef = React.MutableRefObject<number>;

function Mark({
  spinTarget,
  reducedMotion,
  onReady,
}: {
  spinTarget: SpinRef;
  reducedMotion: boolean;
  onReady: () => void;
}) {
  const group = useRef<Group>(null);

  // Mounting means the font resolved (Text3D suspends until then) — the
  // flat DOM glyph behind the canvas can hand off.
  useEffect(onReady, [onReady]);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g || reducedMotion) return;
    const t = state.clock.elapsedTime;
    // Hover spins land on a full turn; the idle sway rides on top so the
    // mark always settles facing forward and reads as a B.
    easing.damp(g.rotation, "y", spinTarget.current + Math.sin(t * 0.5) * 0.28, 0.3, delta);
    easing.damp(g.rotation, "x", Math.cos(t * 0.4) * 0.08, 0.4, delta);
  });

  return (
    // y offset ≈ 5px: the 44px frame spans ~2.29 world units at this camera
    <group ref={group} position={[0.05, 0.09, 0]}>
      <Center>
        <Text3D
          font="/fonts/helvetiker_bold.typeface.json"
          size={1.1}
          height={0.4}
          bevelEnabled
          bevelSize={0.04}
          bevelThickness={0.06}
          bevelSegments={4}
          curveSegments={16}
        >
          B
          <meshStandardMaterial color="#da291c" metalness={0.35} roughness={0.3} />
        </Text3D>
      </Center>
    </group>
  );
}

/**
 * Miniature sibling of the hero's glass B: its own 44px transparent canvas
 * inside the nav pill. Standard material instead of transmission — at this
 * size the extra render pass would be pure waste. Only mounts its WebGL
 * context at md+ where the desktop nav is actually visible; below that the
 * flat glyph fallback renders (and doubles as the font-loading fallback).
 */
export const NavLogo3D = forwardRef<NavLogo3DHandle>(function NavLogo3D(_, ref) {
  const spinTarget = useRef(0);
  const [loaded, setLoaded] = useState(false);
  const [desktop, setDesktop] = useState(
    () => window.matchMedia("(min-width: 768px)").matches,
  );
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = (e: MediaQueryListEvent) => setDesktop(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useImperativeHandle(ref, () => ({
    spin: () => {
      if (reducedMotion) return;
      spinTarget.current += Math.PI * 2;
    },
  }));

  const fallback = (
    <span className="text-title-md font-bold leading-none text-brand" aria-hidden="true">
      B
    </span>
  );

  if (!desktop || !supportsWebGL()) return fallback;

  return (
    // Absolutely positioned over the (relative) logo button: as a normal grid
    // item the canvas's 300×150 default would win via min-width:auto and R3F
    // would keep measuring the oversized box instead of the 44px circle.
    <div className="absolute inset-0">
      {!loaded && <div className="absolute inset-0 grid place-items-center">{fallback}</div>}
      <Canvas
        className="relative"
        dpr={[1, 2]}
        camera={{ position: [0, 0, 4], fov: 32 }}
        gl={{ alpha: true, antialias: true }}
        frameloop={reducedMotion ? "demand" : "always"}
        style={{ pointerEvents: "none" }}
      >
        <ambientLight intensity={1.4} />
        <directionalLight position={[2, 3, 4]} intensity={2.4} />
        <directionalLight position={[-3, -1, 2]} intensity={0.6} color="#ffffff" />
        <Suspense fallback={null}>
          <Mark
            spinTarget={spinTarget}
            reducedMotion={reducedMotion}
            onReady={() => setLoaded(true)}
          />
        </Suspense>
      </Canvas>
    </div>
  );
});
