import { QueryClientProvider } from "@tanstack/react-query";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
  type Theme,
} from "expo-router/react-navigation";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Platform, type ViewStyle } from "react-native";

import { queryClient } from "@/api/query-client";
import { useAppFocus } from "@/hooks/useAppFocus";
import { ThemeProvider, useTheme } from "@/theme/ThemeProvider";
import { MAX_CONTENT_WIDTH } from "@/theme/layout";

const webContent: ViewStyle | undefined =
  Platform.OS === "web"
    ? { width: "100%", maxWidth: MAX_CONTENT_WIDTH, alignSelf: "center" }
    : undefined;

export default function RootLayout() {
  useAppFocus();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ThemedApp />
      </ThemeProvider>
    </QueryClientProvider>
  );
}

function ThemedApp() {
  const { scheme, colors } = useTheme();
  const base = scheme === "dark" ? DarkTheme : DefaultTheme;
  const navigationTheme: Theme = {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.background,
      text: colors.text,
      border: colors.border,
    },
  };

  return (
    <NavigationThemeProvider value={navigationTheme}>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="game/[id]"
          options={{ headerBackTitle: "Back", contentStyle: webContent }}
        />
        <Stack.Screen
          name="settings"
          options={{
            title: "Settings",
            headerBackTitle: "Profile",
            contentStyle: webContent,
          }}
        />
      </Stack>
    </NavigationThemeProvider>
  );
}
