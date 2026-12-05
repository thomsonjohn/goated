import Ionicons from "@expo/vector-icons/Ionicons";
import { Link, Tabs } from "expo-router";
import { useTheme } from "@/theme/ThemeProvider";
import { Pressable, StyleSheet, Platform } from "react-native";

export default function TabLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Discover",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="compass" color={color as string} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="library"
        options={{
          title: "Library",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="library" color={color as string} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="person-circle"
              color={color as string}
              size={size}
            />
          ),
          headerRight: () => (
            <Link href="/settings" asChild>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Settings"
                hitSlop={8}
                android_ripple={{ borderless: true, radius: 20 }}
                style={styles.headerButton}
              >
                <Ionicons
                  name={
                    Platform.OS === "android"
                      ? "settings-sharp"
                      : "settings-outline"
                  }
                  size={24}
                  color={Platform.OS === "ios" ? colors.primary : colors.text}
                />
              </Pressable>
            </Link>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  headerButton: { marginHorizontal: 12 },
});
