import { useMemo } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useDiscover } from "@/api/discover";
import { GameOfTheMomentCard } from "./GameOfTheMomentCard";
import { GameRow } from "./GameRow";
import type { Colors } from "@/theme/colors";
import { useTheme } from "@/theme/ThemeProvider";

export function DiscoverFeed() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const discover = useDiscover();

  if (discover.isPending) {
    return <ActivityIndicator style={styles.spinner} color={colors.primary} />;
  }

  if (discover.isError) {
    return (
      <View style={styles.messageBox}>
        <Text style={styles.message}>
          Couldn&apos;t load games. {discover.error.message}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => discover.refetch()}
          style={styles.retry}
        >
          <Text style={styles.retryText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  const { gameOfTheMoment, caughtOurEye } = discover.data;

  return (
    <FlatList
      data={caughtOurEye}
      keyExtractor={(game) => String(game.id)}
      renderItem={({ item }) => <GameRow game={item} />}
      ListHeaderComponent={
        <View style={styles.header}>
          {gameOfTheMoment ? (
            <GameOfTheMomentCard pick={gameOfTheMoment} />
          ) : null}
          {caughtOurEye.length > 0 ? (
            <Text accessibilityRole="header" style={styles.sectionTitle}>
              What&apos;s caught our eye
            </Text>
          ) : null}
        </View>
      }
      ListEmptyComponent={
        gameOfTheMoment ? undefined : (
          <Text style={styles.message}>Nothing to show yet.</Text>
        )
      }
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    />
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    spinner: { padding: 24 },
    header: { gap: 24, paddingBottom: 4 },
    sectionTitle: {
      paddingHorizontal: 16,
      fontSize: 20,
      fontWeight: "700",
      color: colors.text,
    },
    messageBox: { alignItems: "center", padding: 24, gap: 12 },
    message: { padding: 24, textAlign: "center", color: colors.textMuted },
    retry: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 8,
      backgroundColor: colors.primary,
    },
    retryText: { color: colors.onPrimary, fontWeight: "600" },
  });
}
