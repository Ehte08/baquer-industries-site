import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Without this config tailwind-merge can't tell the custom type scale from
// the custom colors — it sees `text-display-lg text-ink` as two conflicting
// `text-*` classes and silently drops one.
const FONT_SIZES = [
  "display-mega", "display-xl", "display-lg", "display-md",
  "title-md", "title-sm", "body-md", "body-sm",
  "caption", "caption-upper", "button", "nav-link", "number",
];
const COLORS = [
  "brand", "brand-hover", "brand-active",
  "canvas", "canvas-elevated", "canvas-light",
  "ink", "body", "body-strong", "body-on-light",
  "muted", "muted-soft",
  "hairline", "hairline-on-light", "hairline-soft",
  "focus", "success", "warning",
];

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: FONT_SIZES }],
      "text-color": [{ text: COLORS }],
      "border-color": [{ border: COLORS }],
      "bg-color": [{ bg: COLORS }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

let webglSupport: boolean | undefined;

/** Cached WebGL capability probe — decides canvas vs static fallback. */
export function supportsWebGL(): boolean {
  if (webglSupport === undefined) {
    try {
      const canvas = document.createElement("canvas");
      webglSupport = Boolean(
        canvas.getContext("webgl2") ?? canvas.getContext("webgl"),
      );
    } catch {
      webglSupport = false;
    }
  }
  return webglSupport;
}
