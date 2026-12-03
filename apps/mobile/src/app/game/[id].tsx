import { formatPlaytime, ratingToStars, STATUS_LABELS } from "@goated/shared";
import { Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { GameCover } from "@/components/GameCover";
import { getFakeGame } from "@/fake/games";
import { getFakeLibraryEntry } from "@/fake/library";

export default function GameScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const game = getFakeGame(Number(id));

  if (!game) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: "Not found" }} />
        <Text>No game with id {id}</Text>
      </View>
    );
  }

  const entry = getFakeLibraryEntry(game.id);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
    >
      <Stack.Screen options={{ title: game.name }} />

      <View style={styles.header}>
        <GameCover imageId={game.coverImageId} width={120} />
        <View style={styles.headerText}>
          <Text style={styles.title}>{game.name}</Text>
          {game.releaseYear !== null ? (
            <Text style={styles.meta}>{game.releaseYear}</Text>
          ) : null}
          <Text style={styles.meta}>{game.platforms.join(", ")}</Text>
        </View>
      </View>

      <View style={styles.chips}>
        {game.genres.map((genre) => (
          <View key={genre} style={styles.chip}>
            <Text style={styles.chipText}>{genre}</Text>
          </View>
        ))}
      </View>

      {game.summary ? <Text style={styles.summary}>{game.summary}</Text> : null}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Your tracking</Text>
        {entry ? (
          <>
            <Text>{STATUS_LABELS[entry.status]}</Text>
            {entry.rating !== null ? (
              <Text>{ratingToStars(entry.rating)}</Text>
            ) : null}
            {entry.minutesPlayed !== null ? (
              <Text>{formatPlaytime(entry.minutesPlayed)}</Text>
            ) : null}
          </>
        ) : (
          <Text style={styles.meta}>
            Not in your library yet. Adding games arrives in milestone 7.
          </Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: "#fff" },
  content: { padding: 16, gap: 16 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: { flexDirection: "row", gap: 16 },
  headerText: { flex: 1, gap: 6 },
  title: { fontSize: 22, fontWeight: "700" },
  meta: { fontSize: 14, color: "#737373" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "#f0f0f0",
  },
  chipText: { fontSize: 13 },
  summary: { fontSize: 15, lineHeight: 22 },
  card: { padding: 16, gap: 6, borderRadius: 12, backgroundColor: "#f7f5ff" },
  cardTitle: { fontSize: 16, fontWeight: "600" },
});
