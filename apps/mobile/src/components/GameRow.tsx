import type { GameSummary } from "@squadron/shared";
import { StyleSheet, Text, View, Pressable } from "react-native";
import { Link } from "expo-router";

import { GameCover } from "./GameCover";
import { Colors } from "@/theme/colors";
import { useTheme } from "@/theme/ThemeProvider";
import { useMemo } from "react";

type Props = {
  game: GameSummary;
  children?: React.ReactNode;
};

export function GameRow({ game, children }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const meta = [game.releaseYear, game.genres[0]].filter(Boolean).join(" • ");

  return (
    <Link
      href={{ pathname: "/game/[id]", params: { id: String(game.id) } }}
      asChild
    >
      <Pressable>
        {({ pressed }) => (
          <View style={[styles.row, pressed && styles.pressed]}>
            <GameCover imageId={game.coverImageId} width={56} />
            <View style={styles.text}>
              <Text style={styles.name} numberOfLines={2}>
                {game.name}
              </Text>
              {meta ? <Text style={styles.meta}>{meta}</Text> : null}
              {children}
            </View>
          </View>
        )}
      </Pressable>
    </Link>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingHorizontal: 16,
      paddingVertical: 8,
    },
    text: { flex: 1, gap: 4 },
    name: { fontSize: 16, fontWeight: "600", color: colors.text },
    meta: { fontSize: 13, color: colors.textMuted },
    pressed: { backgroundColor: colors.pressed },
  });
}
