import { NativeTabs } from "expo-router/native-tabs";
import { Platform } from "react-native";

import { useTheme } from "@/theme/ThemeProvider";

export default function TabLayout() {
  const { colors } = useTheme();
  const isAndroid = Platform.OS === "android";

  return (
    <NativeTabs
      tintColor={colors.primary}
      // iOS draws its own Liquid Glass bar, so only colour the Android bar.
      backgroundColor={isAndroid ? colors.surface : undefined}
      indicatorColor={colors.primaryContainer}
      iconColor={
        isAndroid
          ? { default: colors.textMuted, selected: colors.text }
          : undefined
      }
      labelStyle={
        isAndroid
          ? {
              default: { color: colors.textMuted },
              selected: { color: colors.text },
            }
          : undefined
      }
    >
      <NativeTabs.Trigger name="(discover)">
        <NativeTabs.Trigger.Label>Discover</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "safari", selected: "safari.fill" }}
          md="explore"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="library">
        <NativeTabs.Trigger.Label>Library</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "books.vertical", selected: "books.vertical.fill" }}
          md="video_library"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{
            default: "person.crop.circle",
            selected: "person.crop.circle.fill",
          }}
          md="account_circle"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
