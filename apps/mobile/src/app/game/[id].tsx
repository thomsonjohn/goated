import { formatPlaytime, ratingToStars, STATUS_LABELS } from "@squadron/shared";
import { Stack, useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { ApiError } from "@/api/client";
import { useGame } from "@/api/games";
import { GameCover } from "@/components/GameCover";
import { getFakeLibraryEntry } from "@/fake/library";
import type { Colors } from "@/theme/colors";
import { useTheme } from "@/theme/ThemeProvider";

export default function GameScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { id } = useLocalSearchParams<{ id: string }>();
  const gameId = Number(id);
  const { data: game, isPending, isError, error, refetch } = useGame(gameId);

  const validId = Number.isInteger(gameId) && gameId > 0;
  const notFound =
    !validId || (isError && error instanceof ApiError && error.status === 404);

  if (notFound) {
    return (
      <View style={[styles.screen, styles.center]}>
        <Stack.Screen options={{ title: "Not found" }} />
        <Text style={styles.body}>No game with id {id}</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={[styles.screen, styles.center]}>
        <Stack.Screen options={{ title: "Error" }} />
        <Text style={styles.body}>Couldn&apos;t load this game.</Text>
        <Text style={styles.meta}>{error.message}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => refetch()}
          style={styles.retry}
        >
          <Text style={styles.retryText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  if (isPending) {
    return (
      <View style={[styles.screen, styles.center]}>
        <Stack.Screen options={{ title: "" }} />
        <ActivityIndicator color={colors.primary} />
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
    center: { alignItems: "center", justifyContent: "center", gap: 12 },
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
    retry: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 8,
      backgroundColor: colors.primary,
    },
    retryText: { color: colors.onPrimary, fontWeight: "600" },
  });
}
