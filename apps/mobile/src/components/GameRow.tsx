import type { GameSummary } from "@goated/shared";
import { StyleSheet, Text, View, Pressable } from "react-native";
import { Link } from "expo-router";

import { GameCover } from "./GameCover";

type Props = {
  game: GameSummary;
  children?: React.ReactNode;
};

export function GameRow({ game, children }: Props) {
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

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  text: { flex: 1, gap: 4 },
  name: { fontSize: 16, fontWeight: "600" },
  meta: { fontSize: 13, color: "#737373" },
  pressed: { backgroundColor: "#f5f5f5" },
});
