import type { GameOfTheMoment } from "@squadron/shared";
import { Link } from "expo-router";
import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { GameCover } from "./GameCover";
import type { Colors } from "@/theme/colors";
import { useTheme } from "@/theme/ThemeProvider";

export function GameOfTheMomentCard({ pick }: { pick: GameOfTheMoment }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { game } = pick;
  const description = pick.blurb ?? game.summary;

  return (
    <Link
      href={{ pathname: "/game/[id]", params: { id: String(game.id) } }}
      asChild
    >
      <Pressable accessibilityHint="Opens the game">
        {({ pressed }) => (
          <View style={[styles.card, pressed && styles.pressed]}>
            <GameCover imageId={game.coverImageId} width={110} />
            <View style={styles.text}>
              <Text style={styles.eyebrow}>Game of the moment</Text>
              <Text style={styles.name} numberOfLines={2}>
                {game.name}
              </Text>
              {description ? (
                <Text style={styles.description} numberOfLines={4}>
                  {description}
                </Text>
              ) : null}
            </View>
          </View>
        )}
      </Pressable>
    </Link>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    card: {
      flexDirection: "row",
      gap: 16,
      marginHorizontal: 16,
      padding: 16,
      borderRadius: 16,
      backgroundColor: colors.surface,
    },
    pressed: { opacity: 0.8 },
    text: { flex: 1, gap: 6 },
    eyebrow: {
      fontSize: 12,
      fontWeight: "700",
      textTransform: "uppercase",
      color: colors.primary,
    },
    name: { fontSize: 20, fontWeight: "700", color: colors.text },
    description: { fontSize: 14, lineHeight: 20, color: colors.textMuted },
  });
}
