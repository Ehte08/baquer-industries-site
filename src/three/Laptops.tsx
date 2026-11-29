import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useGLTF, useTexture } from "@react-three/drei";
import { easing } from "maath";
import {
  ClampToEdgeWrapping,
  MathUtils,
  MeshBasicMaterial,
  SRGBColorSpace,
  Vector3,
  type Group,
  type Material,
  type Mesh,
  type Texture,
} from "three";
import { useAppStore } from "@/lib/store";
import { projects, type Project } from "@/content/projects";
import { focalIndex, SPACING } from "@/lib/workTimeline";

const MODEL_URL = "/models/mac-draco.glb";
const DRACO_PATH = "/draco/";
/** 1600px variants of the project screenshots, generated for GPU memory. */
const SCREEN_URLS = projects.map((p) => p.image.replace("/work/", "/work/screens/"));

/** Lid hinge angles from the pmndrs floating-laptop demo. */
const HINGE_CLOSED = 1.575;
const HINGE_OPEN = -0.425;
/** Focal-distance window inside which a laptop counts as "open". */
const OPEN_WINDOW = 0.55;

/**
 * Scrolling the page on the lid was tried and reverted. It needs vertical
 * overflow to pan through and the captures are exactly the screen's aspect,
 * so the only way to make room was to zoom in — which cropped the client's
 * logo and the first word of their headline. Showing their site correctly
 * beats animating it. Full-height captures would make it work properly.
 */

useGLTF.preload(MODEL_URL, DRACO_PATH);

interface GLTFResult {
  nodes: Record<string, Mesh>;
  materials: Record<string, Material>;
}

/**
 * The Work section's five MacBooks, lined up one below the other in world
 * space. Reads `progress.work` from the store each frame and slides the
 * whole rank vertically so laptops pass through view one at a time; the
 * laptop nearest the focal point opens its lid and floats gently. Clicking
 * an open laptop visits the live site.
 */
export function Laptops() {
  const { nodes, materials } = useGLTF(MODEL_URL, DRACO_PATH) as unknown as GLTFResult;
  const textures = useTexture(SCREEN_URLS);
  const rootRef = useRef<Group>(null);
  /** Continuous focal index, shared with each laptop's frame loop. */
  const focal = useRef({ f: -10, active: false });

  // The screen face's aspect, measured from the mesh itself — drives the
  // cover-crop of the (wider) screenshots.
  const screenAspect = useMemo(() => {
    const geo = nodes["Cube008_2"].geometry;
    geo.computeBoundingBox();
    const size = new Vector3();
    geo.boundingBox!.getSize(size);
    const dims = [size.x, size.y, size.z].sort((a, b) => b - a);
    return dims[0] / dims[1];
  }, [nodes]);

  const screenMaterials = useMemo(
    () =>
      textures.map((tex: Texture) => {
        tex.colorSpace = SRGBColorSpace;
        tex.wrapS = tex.wrapT = ClampToEdgeWrapping;
        tex.anisotropy = 8;
        tex.flipY = false; // glTF UV convention
        const img = tex.image as { width: number; height: number };
        const imageAspect = img.width / img.height;
        const repeatX = Math.min(1, screenAspect / imageAspect);
        tex.repeat.set(repeatX, 1);
        // The captures are 1.6:1, near enough the shape of the screen mesh,
        // so repeatX resolves to ~1 and almost nothing is cropped. This
        // stays as a safety net: drop in a differently shaped image later
        // and it will be trimmed from the right rather than through the
        // middle, which is where a website keeps its logo and headline.
        tex.offset.set(Math.min(0.02, (1 - repeatX) / 2), 0);
        tex.needsUpdate = true;
        return new MeshBasicMaterial({ map: tex, toneMapped: false });
      }),
    [textures, screenAspect],
  );

  useEffect(
    () => () => screenMaterials.forEach((m) => m.dispose()),
    [screenMaterials],
  );

  useFrame((state, delta) => {
    const root = rootRef.current;
    if (!root) return;
    const p = useAppStore.getState().progress.work;
    const active = p > 0.001 && p < 0.999;
    root.visible = active;
    focal.current.active = active;
    if (!active) return;

    const f = focalIndex(p);
    focal.current.f = f;

    const portrait = state.size.width < state.size.height;
    // Landscape: laptop center-stage with the editorial type composed around
    // it. Portrait: upper half, info stack at the bottom.
    const targetX = 0;
    // The nav pill is fixed, centred and sits in the DOM layer above this
    // one, so nothing here can lay out around it. A small downward bias in
    // landscape keeps the lid clear of it; there is free space below.
    const yBias = portrait ? 0.35 : -0.28;
    easing.damp(root.position, "x", targetX, 0.3, delta);
    // progress is already Lenis-smoothed — keep this damp light so the
    // laptop doesn't lag its DOM overlay.
    easing.damp(root.position, "y", f * SPACING + yBias, 0.12, delta);
  });

  return (
    <group ref={rootRef} visible={false}>
      {projects.map((project, i) => (
        <Laptop
          key={project.slug}
          index={i}
          project={project}
          nodes={nodes}
          materials={materials}
          screenMaterial={screenMaterials[i]}
          focal={focal}
          position={[0, -i * SPACING, 0]}
        />
      ))}
    </group>
  );
}

interface LaptopProps {
  index: number;
  project: Project;
  nodes: GLTFResult["nodes"];
  materials: GLTFResult["materials"];
  screenMaterial: MeshBasicMaterial;
  focal: React.RefObject<{ f: number; active: boolean }>;
  position: [number, number, number];
}

function Laptop({
  index,
  project,
  nodes,
  materials,
  screenMaterial,
  focal,
  position,
}: LaptopProps) {
  const floatRef = useRef<Group>(null);
  const innerRef = useRef<Group>(null);
  const hingeRef = useRef<Group>(null);
  const openness = useRef(0);
  const hovered = useRef(false);

  useFrame((state, delta) => {
    const float = floatRef.current;
    const inner = innerRef.current;
    const hinge = hingeRef.current;
    if (!float || !inner || !hinge || !focal.current?.active) return;

    const dist = Math.abs(focal.current.f - index);
    // Skip far-offscreen laptops entirely.
    if (dist > 2) return;

    const open = MathUtils.clamp(1 - dist / OPEN_WINDOW, 0, 1);
    const eased = open * open * (3 - 2 * open); // smoothstep
    openness.current = eased;

    easing.damp(
      hinge.rotation,
      "x",
      MathUtils.lerp(HINGE_CLOSED, HINGE_OPEN, eased),
      0.18,
      delta,
    );

    // Demo-style idle drift, scaled down and weighted by openness, plus a
    // whisper of pointer parallax.
    const t = state.clock.elapsedTime;
    const { pointer } = useAppStore.getState();
    // Closed laptops lean back further so their top face catches the studio
    // light — edge-on against the dark canvas they'd disappear.
    const baseTilt = MathUtils.lerp(0.42, 0.12, eased);
    // Hovering makes it lean into the cursor properly rather than drifting.
    // Clicking opens the live site and nothing on screen said so; leaning,
    // lifting and growing under the pointer is how it says so.
    const lean = hovered.current ? 2.6 : 1;
    easing.damp(
      float.rotation,
      "x",
      baseTilt + eased * (Math.cos(t / 10) / 12) + pointer.y * 0.04 * lean,
      0.25,
      delta,
    );
    easing.damp(
      float.rotation,
      "y",
      eased * (Math.sin(t / 10) / 5) + pointer.x * 0.06 * lean,
      0.25,
      delta,
    );
    easing.damp(
      float.position,
      "y",
      eased * Math.sin(t * 1.2) * 0.06 + (hovered.current ? 0.14 : 0),
      0.25,
      delta,
    );

    const portrait = state.size.width < state.size.height;
    const s = (portrait ? 0.18 : 0.26) * (hovered.current ? 1.04 : 1);
    easing.damp3(inner.scale, s, 0.3, delta);
  });

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (openness.current < 0.7) return;
    // The canvas raycasts from body-level events, so clicks on DOM links
    // over the laptop also land here — let real interactive elements win.
    const target = e.nativeEvent?.target as HTMLElement | null;
    if (target?.closest?.("a,button,input,textarea,select")) return;
    window.open(project.url, "_blank", "noopener,noreferrer");
  };

  const onPointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (openness.current < 0.7) return;
    hovered.current = true;
    document.body.style.cursor = "pointer";
  };
  const onPointerOut = () => {
    hovered.current = false;
    document.body.style.cursor = "auto";
  };
  useEffect(
    () => () => {
      document.body.style.cursor = "auto";
    },
    [],
  );

  return (
    // Outer group owns the rank position; the float group inside is free to
    // bob without fighting it.
    <group position={position}>
      <group ref={floatRef}>
      <group
        ref={innerRef}
        scale={0.26}
        onClick={onClick}
        onPointerOver={onPointerOver}
        onPointerOut={onPointerOut}
        dispose={null}
      >
        {/* Lid — hinge rotates about x; mesh tree mirrors the pmndrs demo */}
        <group ref={hingeRef} rotation-x={HINGE_CLOSED} position={[0, -0.04, 0.41]}>
          <group position={[0, 2.96, -0.13]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh material={materials.aluminium} geometry={nodes["Cube008"].geometry} />
            <mesh material={materials["matte.001"]} geometry={nodes["Cube008_1"].geometry} />
            <mesh material={screenMaterial} geometry={nodes["Cube008_2"].geometry} />
          </group>
        </group>
        {/* Base */}
        <mesh
          material={materials.keys}
          geometry={nodes.keyboard.geometry}
          position={[1.79, 0, 3.45]}
        />
        <group position={[0, -0.1, 3.39]}>
          <mesh material={materials.aluminium} geometry={nodes["Cube002"].geometry} />
          <mesh material={materials.trackpad} geometry={nodes["Cube002_1"].geometry} />
        </group>
        <mesh
          material={materials.touchbar}
          geometry={nodes.touchbar.geometry}
          position={[0, -0.03, 1.2]}
        />
      </group>
      </group>
    </group>
  );
}
