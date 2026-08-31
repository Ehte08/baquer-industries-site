import type { CSSProperties } from "react";
import type { ProjectTheme } from "@/content/projects";

/** Inline styles for a project's oversized display name. */
export function displayStyles(theme: ProjectTheme): CSSProperties {
  return {
    fontFamily: theme.displayFamily,
    fontWeight: theme.displayWeight,
    fontStyle: theme.displayStyle,
    textTransform: theme.displayTransform,
    letterSpacing: theme.displayTracking,
    textShadow: theme.glow
      ? `0 0 6px ${theme.accent}, 0 0 14px ${theme.accent}99, 0 0 28px ${theme.accent}55`
      : undefined,
  };
}

/** Inline styles for the stat value — display voice, no glow. */
export function statStyles(theme: ProjectTheme): CSSProperties {
  return {
    fontFamily: theme.displayFamily,
    fontWeight: Math.max(700, theme.displayWeight),
    fontStyle: theme.displayStyle,
  };
}

/** Inline styles for captions/tags (tech mono where the brand has one). */
export function captionStyles(theme: ProjectTheme): CSSProperties | undefined {
  return theme.captionFamily ? { fontFamily: theme.captionFamily } : undefined;
}

/** Inline styles for the pitch copy. */
export function bodyStyles(theme: ProjectTheme): CSSProperties | undefined {
  return theme.bodyFamily
    ? { fontFamily: theme.bodyFamily, fontStyle: theme.bodyStyle }
    : undefined;
}
