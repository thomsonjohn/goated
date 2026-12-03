import { useMemo } from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import { AppearanceOptions } from "@/components/AppearanceOptions";
import type { Colors } from "@/theme/colors";
import { useTheme } from "@/theme/ThemeProvider";

export default function SettingsScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
    >
      <Text style={styles.sectionHeader} accessibilityRole="header">
        Appearance
      </Text>
      <AppearanceOptions />
      <Text style={styles.footer}>
        System matches your device&apos;s light or dark setting.
      </Text>
    </ScrollView>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    screen: { backgroundColor: colors.background },
    content: { paddingVertical: 24, paddingHorizontal: 16 },
    sectionHeader: {
      fontSize: 13,
      fontWeight: "600",
      color: colors.textMuted,
      marginBottom: 8,
      marginLeft: 16,
    },
    footer: {
      fontSize: 13,
      color: colors.textMuted,
      marginTop: 8,
      marginLeft: 16,
    },
  });
}
