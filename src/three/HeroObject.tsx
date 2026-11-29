import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Center, Float, MeshTransmissionMaterial, Text3D } from "@react-three/drei";
import { easing } from "maath";
import type { Group } from "three";
import { useAppStore } from "@/lib/store";

/**
 * The studio mark: an extruded glass "B" floating in the garage light.
 * Reads scroll state from the store each frame — as the page moves into
 * the work section it recedes upward; it drifts back in for the contact
 * finale. Transmission samples/resolution kept low: the material costs an
 * extra render pass.
 */
export function HeroObject({ reducedMotion }: { reducedMotion: boolean }) {
  const group = useRef<Group>(null);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const { page, progress } = useAppStore.getState();

    // Journey choreography: present in hero, recedes through manifesto/work,
    // returns small and low for the contact finale.
    const contact = progress.contact;
    const recede = Math.min(1, page * 3); // gone by ~1/3 of the page
    // Fully receded and not yet returning — skip the transmission
    // material's extra render pass through the work/services stretch.
    g.visible = recede < 1 || contact > 0.001;
    // Portrait viewports: center the mark above the copy instead of stage right
    const portrait = state.size.width < state.size.height;
    const baseX = portrait ? 0 : 1.55;
    const baseY = portrait ? 1.1 : -0.1;
    const baseZ = portrait ? -2 : 0;
    const target: [number, number, number] = [
      baseX + recede * 1.2 - contact * 1.4,
      baseY + recede * 3.2 - contact * (portrait ? 4.6 : 3.6),
      baseZ - recede * 4 + contact * 2.2,
    ];
    easing.damp3(g.position, target, 0.6, delta);

    // Hand-off to the work section. The mark was beautifully made and it
    // never actually did anything: it floated, drifted with the pointer and
    // slid out of frame, which made the hero and the work read as two
    // unrelated sections. Now it turns edge-on and shrinks back as the first
    // laptop rises, so leaving the hero is one move rather than two.
    //
    // Subtracting `contact` means the finale undoes it: the mark returns
    // upright and full size rather than coming back as a turned-away sliver.
    const away = Math.max(0, recede - contact);
    const handoff = away * away; // holds its ground, then goes
    easing.damp3(g.scale, 1 - handoff * 0.6, 0.6, delta);

    if (!reducedMotion) {
      // Gentle oscillation, never past ~20° — the mark must always read as a
      // B, right up until the hand-off deliberately turns it away.
      const t = state.clock.elapsedTime;
      const idle = 1 - handoff;
      easing.damp(
        g.rotation,
        "y",
        (Math.sin(t * 0.35) * 0.3 + state.pointer.x * 0.15) * idle -
          handoff * (Math.PI / 2),
        0.4,
        delta,
      );
      easing.damp(g.rotation, "x", state.pointer.y * 0.12 * idle, 0.5, delta);
    }
  });

  return (
    <group ref={group} position={[1.55, -0.1, 0]}>
      <Float
        speed={reducedMotion ? 0 : 1.6}
        rotationIntensity={reducedMotion ? 0 : 0.4}
        floatIntensity={reducedMotion ? 0 : 0.9}
      >
        <Center>
          <Text3D
            font="/fonts/helvetiker_bold.typeface.json"
            size={2.1}
            height={0.55}
            bevelEnabled
            bevelSize={0.05}
            bevelThickness={0.08}
            bevelSegments={6}
            curveSegments={24}
          >
            B
            <MeshTransmissionMaterial
              samples={5}
              resolution={384}
              thickness={0.9}
              roughness={0.08}
              chromaticAberration={0.25}
              anisotropicBlur={0.3}
              distortion={0.4}
              distortionScale={0.4}
              temporalDistortion={reducedMotion ? 0 : 0.1}
              ior={1.4}
              color="#ffffff"
              envMapIntensity={1.6}
            />
          </Text3D>
        </Center>
      </Float>
    </group>
  );
}
