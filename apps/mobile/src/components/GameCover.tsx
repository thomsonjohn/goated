import { coverUrl } from "@squadron/shared";
import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { Colors } from "@/theme/colors";
import { useMemo } from "react";

type Props = {
  imageId: string | null;
  width: number;
};

export function GameCover({ imageId, width }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  if (!imageId) {
    return (
      <View style={[styles.cover, styles.placeholder, { width }]}>
        <Text style={styles.placeholderText}>No cover</Text>
      </View>
    );
  }

  return (
    <Image
      source={coverUrl(imageId)}
      style={[styles.cover, { width }]}
      contentFit="cover"
      transition={150}
    />
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    cover: {
      aspectRatio: 3 / 4,
      borderRadius: 6,
      backgroundColor: colors.surfaceMuted,
    },
    placeholder: { alignItems: "center", justifyContent: "center" },
    placeholderText: {
      fontSize: 10,
      color: colors.textMuted,
      textAlign: "center",
    },
  });
}
