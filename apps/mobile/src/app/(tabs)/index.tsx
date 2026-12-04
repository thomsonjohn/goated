import { useMemo, useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
  StyleSheet,
  FlatList,
  TextInput,
} from "react-native";

import { GameRow } from "@/components/GameRow";
import { useTheme } from "@/theme/ThemeProvider";
import type { Colors } from "@/theme/colors";
import { GameSearchQuerySchema } from "@goated/shared";
import { useGameSearch } from "@/api/games";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

function Separator() {
  const { colors } = useTheme();
  return (
    <View
      style={{
        height: StyleSheet.hairlineWidth,
        marginLeft: 84,
        backgroundColor: colors.border,
      }}
    />
  );
}

export default function SearchScreen() {
  const { colors, scheme } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [query, setQuery] = useState("");

  const debouncedQuery = useDebouncedValue(query.trim(), 300);
  const canSearch = GameSearchQuerySchema.safeParse({
    q: debouncedQuery,
  }).success;
  const search = useGameSearch(debouncedQuery, canSearch);
  const results = search.data?.results ?? [];

  let message: ReactNode = null;

  if (!canSearch) {
    message = (
      <Text style={styles.message}>Type at least 2 letters to search.</Text>
    );
  } else if (search.isError) {
    message = (
      <View style={styles.messageBox}>
        <Text style={styles.message}>
          Couldn&apos;t load results. {search.error.message}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => search.refetch()}
          style={styles.retry}
        >
          <Text style={styles.retryText}>Try again</Text>
        </Pressable>
      </View>
    );
  } else if (results.length === 0) {
    message = (
      <Text style={styles.message}>
        No games match &quot;{debouncedQuery}&quot;
      </Text>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search games"
          placeholderTextColor={colors.textMuted}
          keyboardAppearance={scheme}
          autoCapitalize="none"
          autoCorrect={false}
          clearButtonMode="while-editing"
          returnKeyType="search"
          style={styles.input}
        />
        {canSearch && search.isFetching ? (
          <ActivityIndicator
            style={styles.inputSpinner}
            color={colors.primary}
          />
        ) : null}
      </View>
      {message ?? (
        <FlatList
          data={results}
          keyExtractor={(game) => String(game.id)}
          renderItem={({ item }) => <GameRow game={item} />}
          ItemSeparatorComponent={Separator}
          style={search.isPlaceholderData ? styles.stale : undefined}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        />
      )}
    </View>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    searchRow: { justifyContent: "center" },
    input: {
      margin: 16,
      paddingHorizontal: 12,
      paddingVertical: 10,
      paddingRight: 40,
      borderRadius: 8,
      backgroundColor: colors.surfaceMuted,
      color: colors.text,
      fontSize: 16,
    },
    inputSpinner: { position: "absolute", right: 28 },
    messageBox: { alignItems: "center", padding: 24, gap: 12 },
    message: { padding: 24, textAlign: "center", color: colors.textMuted },
    spinner: { padding: 24 },
    retry: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 8,
      backgroundColor: colors.primary,
    },
    retryText: { color: colors.onPrimary, fontWeight: "600" },
    stale: { opacity: 0.5 },
  });
}
