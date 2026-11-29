import { create } from "zustand";

/**
 * Fast-path scroll/pointer state. Written from ScrollTrigger onUpdate and
 * pointer handlers via setState, read inside useFrame via getState() —
 * never subscribed to from React components that render every frame.
 */
export type SectionKey = "hero" | "work" | "services" | "about" | "contact";

interface AppState {
  /** 0..1 scrub progress per section, driven by ScrollTrigger */
  progress: Record<SectionKey, number>;
  /** Global page progress 0..1 */
  page: number;
  /** Lenis smoothed scroll velocity (px/frame-ish) */
  velocity: number;
  /** Normalized pointer, -1..1 */
  pointer: { x: number; y: number };
  /** Loader has handed the page over: the scene may animate in */
  ready: boolean;
  setReady: (ready: boolean) => void;
  /** WebGL canvas created its first frame (set from onCreated) */
  sceneReady: boolean;
  /**
   * Step-one answer implied by the service card the visitor picked, so
   * choosing a tier is a shortcut into the inquiry form rather than a
   * decoration. Set through set() on purpose: the form has to re-render.
   */
  pickedService: string | null;
  setPickedService: (value: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  progress: {
    hero: 0,
    work: 0,
    services: 0,
    about: 0,
    contact: 0,
  },
  page: 0,
  velocity: 0,
  pointer: { x: 0, y: 0 },
  ready: false,
  setReady: (ready) => set({ ready }),
  sceneReady: false,
  pickedService: null,
  setPickedService: (pickedService) => set({ pickedService }),
}));

export const setSceneReady = () => {
  useAppStore.getState().sceneReady = true;
};

/** Imperative writers — mutate without triggering React renders where possible. */
export const setSectionProgress = (key: SectionKey, value: number) => {
  // Mutating the nested record directly is intentional: useFrame consumers
  // read via getState() every frame; React components never subscribe to it.
  useAppStore.getState().progress[key] = value;
};

export const setPage = (value: number) => {
  useAppStore.getState().page = value;
};

export const setVelocity = (value: number) => {
  useAppStore.getState().velocity = value;
};

export const setPointer = (x: number, y: number) => {
  const p = useAppStore.getState().pointer;
  p.x = x;
  p.y = y;
};
