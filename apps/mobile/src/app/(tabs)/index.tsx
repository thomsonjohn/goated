import { useMemo, useState } from "react";
import { Text, View, StyleSheet, FlatList, TextInput } from "react-native";

import { GameRow } from "@/components/GameRow";
import { FAKE_GAMES } from "@/fake/games";
import { useTheme } from "@/theme/ThemeProvider";
import { Colors } from "@/theme/colors";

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

  const q = query.trim().toLowerCase();
  const results = q
    ? FAKE_GAMES.filter((game) => game.name.toLowerCase().includes(q))
    : FAKE_GAMES;

  return (
    <View style={styles.container}>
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
      <FlatList
        data={results}
        keyExtractor={(game) => String(game.id)}
        renderItem={({ item }) => <GameRow game={item} />}
        ItemSeparatorComponent={Separator}
        ListEmptyComponent={
          <Text style={styles.empty}>No games match &quot;{query}&quot;</Text>
        }
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      />
    </View>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    input: {
      margin: 16,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderRadius: 8,
      backgroundColor: colors.surfaceMuted,
      color: colors.text,
      fontSize: 16,
    },
    empty: { padding: 24, textAlign: "center", color: colors.textMuted },
  });
}
