export type ColorScheme = "light" | "dark";

export interface Colors {
  background: string;
  surface: string;
  surfaceMuted: string;
  text: string;
  textMuted: string;
  border: string;
  pressed: string;
  primary: string;
  onPrimary: string;
  primaryContainer: string;
}

export const palettes: Record<ColorScheme, Colors> = {
  light: {
    background: "#ffffff",
    surface: "#f7f5ff",
    surfaceMuted: "#f0f0f0",
    text: "#171717",
    textMuted: "#737373",
    border: "#e5e5e5",
    pressed: "#f5f5f5",
    primary: "#9b8cee",
    onPrimary: "#ffffff",
    primaryContainer: "#e9e4fc",
  },
  dark: {
    background: "#141218",
    surface: "#221e29",
    surfaceMuted: "#261e32",
    text: "#f5f2f8",
    textMuted: "#bcb3c6",
    border: "#453b51",
    pressed: "#1d1a22",
    primary: "#a78bfa",
    onPrimary: "#0a0a0a",
    primaryContainer: "#3b3057",
  },
};
