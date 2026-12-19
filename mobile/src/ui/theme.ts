import { Platform } from "react-native";

/**
 * BioSync design system: Daylight Almanac.
 *
 * Light, neutral grounds; the day's three dose blocks each own a sky colour;
 * one reserved ember marks only the current block and its primary action.
 * Token names are kept from the first design so every screen re-themes from here.
 */
export const colors = {
  background: "#F6F7F9",
  foreground: "#14161F",

  surface: "#FFFFFF",
  surfaceElevated: "#FFFFFF",
  card: "#FFFFFF",

  /** Semantic tones (names kept for compatibility). */
  emerald: "#157A55",
  cyan: "#2F5470",
  amber: "#9A5B00",
  crimson: "#C62828",

  /** Primary actions are ink; ember is reserved for the current block. */
  primary: "#14161F",
  primaryForeground: "#FFFFFF",
  ember: "#C9461F",
  sun: "#E8552D",

  muted: "#EEF0F3",
  mutedForeground: "#5E6270",
  accent: "#E6E8EC",
  border: "#E3E5EA",

  onAccent: "#FFFFFF",
  overlay: "rgba(20, 22, 31, 0.4)",
} as const;

/** The sky behind each dose block, with the ink and secondary text it carries. */
export const sky = {
  morning: { ground: "#FFE2C2", ink: "#3D2614", soft: "#7A4A22", line: "#C79A73", now: "#A83A17" },
  afternoon: { ground: "#D7E8F4", ink: "#142F44", soft: "#2F5470", line: "#8FB0C8", now: "#A83A17" },
  evening: { ground: "#22264F", ink: "#F3F1FA", soft: "#B9BCE0", line: "#5D62A0", now: "#FF8A5C" },
} as const;

/** Stable per-supplement colour codes; the same item keeps its colour on every screen. */
const CODES = [
  "#7C5CFF", "#E0A100", "#1F9D8B", "#3B82F6", "#E25C7A", "#4F9D3A",
  "#C08BFF", "#F2785C", "#B87333", "#64748B", "#1E5AA8", "#06B6D4",
] as const;

export function codeColor(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return CODES[h % CODES.length]!;
}

export type ToneName = "emerald" | "cyan" | "amber" | "crimson";

export const tones: Record<ToneName, string> = {
  emerald: colors.emerald,
  cyan: colors.cyan,
  amber: colors.amber,
  crimson: colors.crimson,
};

/**
 * Applies an alpha channel to a `#RRGGBB` token.
 * Mirrors the web's `bg-emerald/10` style opacity utilities.
 */
export function alpha(hex: string, amount: number): string {
  const value = hex.replace("#", "");
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${Math.min(1, Math.max(0, amount))})`;
}

/** 4pt spacing scale. */
export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
} as const;

/** Radii derived from the web `--radius: 1rem` base. */
export const radius = {
  sm: 12,
  md: 14,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 28,
  full: 999,
} as const;

/**
 * Type ramp. The web design used 9–11px labels, which fall below both the iOS
 * (11pt) and Android (12sp) legibility floors — the native ramp lifts those to
 * 11/12pt while keeping the visual hierarchy intact.
 */
export const fontSize = {
  micro: 11,
  caption: 13,
  body: 15,
  bodyLg: 17,
  title: 17,
  headline: 22,
  display: 34,
} as const;

export const fontWeight = {
  regular: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
} as const satisfies Record<string, "400" | "500" | "600" | "700">;

/** Minimum interactive size. Apple HIG: 44pt. Material: 48dp. */
export const HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 } as const;
export const MIN_TOUCH = Platform.OS === "android" ? 48 : 44;

/** Kept for API compatibility; the light world uses hairlines, not glows. */
export function glow(_color: string) {
  return {};
}

export const elevation = {
  card: Platform.select({
    ios: {
      shadowColor: "#14161F",
      shadowOpacity: 0.06,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 2 },
    },
    android: {},
    default: {},
  }),
} as const;

/** Duration tokens; every one is skipped when Reduce Motion is on. */
export const motion = {
  fast: 150,
  base: 240,
  slow: 600,
} as const;
