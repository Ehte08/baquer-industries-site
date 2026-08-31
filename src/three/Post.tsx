import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Noise,
  Vignette,
} from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import type { ChromaticAberrationEffect } from "postprocessing";
import { Vector2 } from "three";
import { useAppStore } from "@/lib/store";

/**
 * One merged composer pass: bloom (mipmap blur — the modern soft look),
 * film grain, vignette, and chromatic aberration whose offset is driven by
 * Lenis scroll velocity — edges smear when you throw the page.
 */
export function Post() {
  const caRef = useRef<ChromaticAberrationEffect | null>(null);
  const caOffset = useMemo(() => new Vector2(0.0006, 0.0004), []);

  useFrame(() => {
    const ca = caRef.current;
    if (!ca) return;
    const v = Math.min(Math.abs(useAppStore.getState().velocity) / 60, 1);
    const amount = 0.0006 + v * 0.004;
    ca.offset.set(amount, amount * 0.6);
  });

  return (
    <EffectComposer multisampling={0}>
      <Bloom mipmapBlur intensity={0.35} luminanceThreshold={0.85} luminanceSmoothing={0.2} />
      <ChromaticAberration
        ref={caRef as never}
        offset={caOffset}
        radialModulation
        modulationOffset={0.5}
      />
      <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.5} />
      <Vignette eskil={false} offset={0.25} darkness={0.75} />
    </EffectComposer>
  );
}
