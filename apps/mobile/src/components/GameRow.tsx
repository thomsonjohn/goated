import type { GameSummary } from "@goated/shared";
import { StyleSheet, Text, View } from "react-native";

import { GameCover } from "./GameCover";

type Props = {
  game: GameSummary;
};

export function GameRow({ game }: Props) {
  const meta = [game.releaseYear, game.genres[0]].filter(Boolean).join(" • ");

  return (
    <View style={styles.row}>
      <GameCover imageId={game.coverImageId} width={56} />
      <View style={styles.text}>
        <Text style={styles.name} numberOfLines={2}>
          {game.name}
        </Text>
        {meta ? <Text style={styles.meta}>{meta}</Text> : null}
      </View>
    </View>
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
});
