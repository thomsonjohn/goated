import { useState } from "react";
import { Text, View, StyleSheet, FlatList, TextInput } from "react-native";
import { APP_NAME } from "@goated/shared";

import { GameRow } from "@/components/GameRow";
import { FAKE_GAMES } from "@/fake/games";

function Separator() {
  return <View style={styles.separator} />;
}

export default function SearchScreen() {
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

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  input: {
    margin: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#f0f0f0",
    fontSize: 16,
  },
  separator: { height: 1, marginLeft: 84, backgroundColor: "#e5e5e5" },
  empty: { padding: 24, textAlign: "center", color: "#737373" },
});
