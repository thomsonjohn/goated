import { focusManager } from "@tanstack/react-query";
import { useEffect } from "react";
import { AppState, Platform, type AppStateStatus } from "react-native";

function onAppStateChange(status: AppStateStatus) {
  // Browsers already tell TanStack Query about focus; native apps need AppState.
  if (Platform.OS !== "web") {
    focusManager.setFocused(status === "active");
  }
}

export function useAppFocus() {
  useEffect(() => {
    const subscription = AppState.addEventListener("change", onAppStateChange);
    return () => subscription.remove();
  }, []);
}
