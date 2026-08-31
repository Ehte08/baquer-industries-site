import { Suspense, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr, PerformanceMonitor, Preload } from "@react-three/drei";
import { Studio } from "@/three/Studio";
import { HeroObject } from "@/three/HeroObject";
import { Laptops } from "@/three/Laptops";
import { CameraRig } from "@/three/CameraRig";
import { Post } from "@/three/Post";
import { setSceneReady } from "@/lib/store";

/**
 * Single persistent WebGL canvas fixed behind the DOM. All 3D lives here;
 * the page content scrolls above it (z-content). Scroll state arrives via
 * the zustand fast-path store — never via React props.
 */
export function SceneCanvas({ reducedMotion }: { reducedMotion: boolean }) {
  const [dpr, setDpr] = useState(1.5);

  return (
    <div className="fixed inset-0 z-canvas" aria-hidden="true">
      <Canvas
        dpr={dpr}
        camera={{ position: [0, 0, 7], fov: 32 }}
        gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
        frameloop={reducedMotion ? "demand" : "always"}
        eventSource={document.body}
        eventPrefix="client"
        style={{ pointerEvents: "none" }}
        onCreated={() => setSceneReady()}
      >
        <color attach="background" args={["#181818"]} />
        <PerformanceMonitor
          onIncline={() => setDpr(Math.min(2, window.devicePixelRatio))}
          onDecline={() => setDpr(1)}
        >
          <Suspense fallback={null}>
            <Studio />
            <HeroObject reducedMotion={reducedMotion} />
            {!reducedMotion && <Laptops />}
            <CameraRig reducedMotion={reducedMotion} />
            <Post />
            <Preload all />
          </Suspense>
          <AdaptiveDpr pixelated />
        </PerformanceMonitor>
      </Canvas>
    </div>
  );
}
