import { Environment, Lightformer } from "@react-three/drei";

/**
 * "Studio garage" lighting: declarative environment built from Lightformers —
 * real-light look for near-free (no shadow-casting lights). One red former
 * gives the Rosso Corsa rim; the rest are neutral white panels.
 */
export function Studio() {
  return (
    <Environment resolution={256} frames={1}>
      {/* Key light — big soft overhead panel */}
      <Lightformer
        intensity={2.2}
        rotation-x={Math.PI / 2}
        position={[0, 4, -1]}
        scale={[10, 6, 1]}
      />
      {/* Cool side fills */}
      <Lightformer
        intensity={1.4}
        rotation-y={Math.PI / 2}
        position={[-5, 1, -1]}
        scale={[6, 2, 1]}
      />
      <Lightformer
        intensity={1.4}
        rotation-y={-Math.PI / 2}
        position={[5, 1, -1]}
        scale={[6, 2, 1]}
      />
      {/* Rosso Corsa rim — the single red voltage in the scene */}
      <Lightformer
        form="ring"
        color="#da291c"
        intensity={3}
        position={[2.5, -1.5, -3]}
        scale={4}
      />
      {/* Low bounce */}
      <Lightformer
        intensity={0.6}
        rotation-x={-Math.PI / 2}
        position={[0, -3, 0]}
        scale={[8, 8, 1]}
        color="#ffffff"
      />
    </Environment>
  );
}
