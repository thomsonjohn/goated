import { Link } from "expo-router";
import {
  TabList,
  TabSlot,
  TabTrigger,
  Tabs,
  type TabTriggerSlotProps,
} from "expo-router/ui";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { MAX_CONTENT_WIDTH } from "@/theme/layout";
import { useTheme } from "@/theme/ThemeProvider";

// TabTrigger passes isFocused, onPress and href to its child.
// "ref" is left out because React Native Web's View ref type differs from the one TabTrigger expects.
type NavLinkProps = Omit<TabTriggerSlotProps, "ref"> & { label: string };

function NavLink({ label, isFocused, ...props }: NavLinkProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      {...props}
      style={[
        styles.link,
        isFocused && { backgroundColor: colors.primaryContainer },
      ]}
    >
      <Text
        style={[
          styles.linkText,
          { color: isFocused ? colors.text : colors.textMuted },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export default function WebTabLayout() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  // On a phone-width browser there isn't room for the name and three links.
  const showBrand = width >= 600;

  return (
    <Tabs style={[styles.root, { backgroundColor: colors.background }]}>
      <TabList asChild>
        <View style={styles.nav}>
          {showBrand && (
            <Text style={[styles.brand, { color: colors.text }]}>Squadron</Text>
          )}

          <TabTrigger name="(discover)" href="/" asChild>
            <NavLink label="Discover" />
          </TabTrigger>
          <TabTrigger name="library" href="/library" asChild>
            <NavLink label="Library" />
          </TabTrigger>
          <TabTrigger name="profile" href="/profile" asChild>
            <NavLink label="Profile" />
          </TabTrigger>

          <View style={styles.spacer} />
          <Link
            href="/settings"
            style={[styles.linkText, { color: colors.textMuted }]}
          >
            Settings
          </Link>
        </View>
      </TabList>

      <TabSlot style={[styles.content, { borderTopColor: colors.border }]} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  nav: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    width: "100%",
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  brand: { marginRight: 16, fontSize: 20, fontWeight: "800" },
  link: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999 },
  linkText: { fontSize: 15, fontWeight: "600" },
  spacer: { flex: 1 },
  content: {
    flex: 1,
    width: "100%",
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: "center",
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
