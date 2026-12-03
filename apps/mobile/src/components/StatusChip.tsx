import { useMemo } from "react";
import { Pressable, StyleSheet, Text } from "react-native";

import type { Colors } from "@/theme/colors";
import { useTheme } from "@/theme/ThemeProvider";

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

export function StatusChip({ label, selected, onPress }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected && styles.selectedChip]}
    >
      <Text style={[styles.label, selected && styles.selectedLabel]}>
        {label}
      </Text>
    </Pressable>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    chip: {
      minHeight: 48,
      justifyContent: "center",
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: colors.textMuted,
    },
    selectedChip: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    label: { color: colors.text, fontSize: 14, fontWeight: "600" },
    selectedLabel: { color: colors.onPrimary },
  });
}
