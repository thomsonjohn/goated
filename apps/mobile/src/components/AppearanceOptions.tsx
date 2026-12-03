import Ionicons from "@expo/vector-icons/Ionicons";
import { useMemo } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import type { Colors } from "@/theme/colors";
import {
  APPEARANCE_PREFERENCES,
  useTheme,
  type AppearancePreference,
} from "@/theme/ThemeProvider";

const LABELS: Record<AppearancePreference, string> = {
  system: "System",
  light: "Light",
  dark: "Dark",
};

const isAndroid = Platform.OS === "android";

export function AppearanceOptions() {
  const { preference, setPreference, colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.group} accessibilityRole="radiogroup">
      {APPEARANCE_PREFERENCES.map((option, index) => {
        const selected = option === preference;
        return (
          <Pressable
            key={option}
            onPress={() => setPreference(option)}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            android_ripple={{ color: colors.pressed }}
            style={({ pressed }) => [
              styles.row,
              pressed && !isAndroid && styles.pressed,
            ]}
          >
            {isAndroid ? (
              <Ionicons
                name={selected ? "radio-button-on" : "radio-button-off"}
                size={22}
                color={selected ? colors.primary : colors.textMuted}
              />
            ) : null}
            <View style={[styles.labelWrap, index > 0 && styles.divider]}>
              <Text style={styles.label}>{LABELS[option]}</Text>
              {!isAndroid && selected ? (
                <Ionicons name="checkmark" size={20} color={colors.primary} />
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    group: {
      backgroundColor: colors.surface,
      borderRadius: isAndroid ? 0 : 12,
      overflow: "hidden",
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: 16,
      paddingLeft: 16,
    },
    pressed: { backgroundColor: colors.pressed },
    labelWrap: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 14,
      paddingRight: 16,
    },
    divider: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
    label: { flex: 1, fontSize: 16, color: colors.text },
  });
}
