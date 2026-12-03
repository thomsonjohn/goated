import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Appearance, Platform, useColorScheme } from "react-native";
import { palettes, type ColorScheme, type Colors } from "./colors";

export const APPEARANCE_PREFERENCES = ["system", "light", "dark"] as const;
export type AppearancePreference = (typeof APPEARANCE_PREFERENCES)[number];

const STORAGE_KEY = "goated.appearnace";

interface ThemeContextValue {
  preference: AppearancePreference;
  setPreference: (preference: AppearancePreference) => void;
  scheme: ColorScheme;
  colors: Colors;
}

const AppThemeContext = createContext<ThemeContextValue | null>(null);

function isPreference(value: string | null): value is AppearancePreference {
  return APPEARANCE_PREFERENCES.some((preference) => preference === value);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [preference, setPreferenceState] =
    useState<AppearancePreference>("system");
  const [loaded, setLoaded] = useState(false);

  // Load the saved choice once at startup
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (isPreference(stored)) setPreferenceState(stored);
      })
      .catch(() => {}) // storage failing shouldn't stop the app; fall back to system
      .finally(() => setLoaded(true));
  }, [preference]);

  // On iOS and Android, also tell native UI (keyboard, alerts) which scheme to use
  useEffect(() => {
    if (Platform.OS !== "web") {
      Appearance.setColorScheme(preference === "system" ? "auto" : preference);
    }
  }, [preference]);

  const scheme: ColorScheme =
    preference === "system"
      ? systemScheme === "dark"
        ? "dark"
        : "light"
      : preference;

  const value = useMemo<ThemeContextValue>(
    () => ({
      preference,
      scheme,
      colors: palettes[scheme],
      setPreference: (next) => {
        setPreferenceState(next);
        AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
      },
    }),
    [preference, scheme],
  );

  if (!loaded) return null;

  return (
    <AppThemeContext.Provider value={value}>
      {children}
    </AppThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const value = useContext(AppThemeContext);
  if (!value) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return value;
}
