import { formatPlaytime, ratingToStars, STATUS_LABELS } from "@goated/shared";
import { Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { GameCover } from "@/components/GameCover";
import { getFakeGame } from "@/fake/games";
import { getFakeLibraryEntry } from "@/fake/library";
import { Colors } from "@/theme/colors";
import { useTheme } from "@/theme/ThemeProvider";
import { useMemo } from "react";

export default function GameScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { id } = useLocalSearchParams<{ id: string }>();
  const game = getFakeGame(Number(id));

  if (!game) {
    return (
      <View style={[styles.screen, styles.center]}>
        <Stack.Screen options={{ title: "Not found" }} />
        <Text style={styles.body}>No game with id {id}</Text>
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
            <Text style={styles.body}>{STATUS_LABELS[entry.status]}</Text>
            {entry.rating !== null ? (
              <Text style={styles.body}>{ratingToStars(entry.rating)}</Text>
            ) : null}
            {entry.minutesPlayed !== null ? (
              <Text style={styles.body}>
                {formatPlaytime(entry.minutesPlayed)}
              </Text>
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

function createStyles(colors: Colors) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    content: { padding: 16, gap: 16 },
    center: { alignItems: "center", justifyContent: "center" },
    header: { flexDirection: "row", gap: 16 },
    headerText: { flex: 1, gap: 6 },
    title: { fontSize: 22, fontWeight: "700", color: colors.text },
    meta: { fontSize: 14, color: colors.textMuted },
    body: { fontSize: 15, color: colors.text },
    chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    chip: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: colors.surfaceMuted,
    },
    chipText: { fontSize: 13, color: colors.text },
    summary: { fontSize: 15, lineHeight: 22, color: colors.text },
    card: {
      padding: 16,
      gap: 6,
      borderRadius: 12,
      backgroundColor: colors.surface,
    },
    cardTitle: { fontSize: 16, fontWeight: "600", color: colors.text },
  });
}
