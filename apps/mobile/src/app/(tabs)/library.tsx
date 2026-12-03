import {
  GAME_STATUSES,
  ratingToStars,
  STATUS_LABELS,
  type GameStatus,
  type LibraryEntry,
} from "@goated/shared";
import { useState } from "react";
import {
  FlatList,
  ScrollView,
  SectionList,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { GameRow } from "@/components/GameRow";
import { StatusChip } from "@/components/StatusChip";
import { FAKE_LIBRARY } from "@/fake/library";

function renderLibraryEntry({ item }: { item: LibraryEntry }) {
  const status = STATUS_LABELS[item.status];

  return (
    <GameRow game={item.game}>
      <Text style={styles.status}>
        {item.rating === null
          ? status
          : `${status} • ${ratingToStars(item.rating)}`}
      </Text>
    </GameRow>
  );
}

function entryKey(entry: LibraryEntry) {
  return String(entry.game.id);
}

export default function LibraryScreen() {
  const [filter, setFilter] = useState<GameStatus | "all">("all");

  const groups = GAME_STATUSES.map((status) => ({
    key: status,
    title: STATUS_LABELS[status],
    data: FAKE_LIBRARY.filter((entry) => entry.status === status),
  }));
  const emptyMessage =
    filter === "all"
      ? "No games in your library yet."
      : `No games under ${STATUS_LABELS[filter]}.`;
  const empty = <Text style={styles.empty}>{emptyMessage}</Text>;

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipScroll}
        contentContainerStyle={styles.chips}
      >
        <StatusChip
          label="All"
          selected={filter === "all"}
          onPress={() => setFilter("all")}
        />
        {groups.map(({ key, title, data }) => (
          <StatusChip
            key={key}
            label={`${title} ${data.length}`}
            selected={filter === key}
            onPress={() => setFilter(key)}
          />
        ))}
      </ScrollView>
      {filter === "all" ? (
        <SectionList
          style={styles.list}
          sections={groups.filter(({ data }) => data.length > 0)}
          keyExtractor={entryKey}
          renderItem={renderLibraryEntry}
          renderSectionHeader={({ section }) => (
            <Text accessibilityRole="header" style={styles.sectionHeader}>
              {section.title}
            </Text>
          )}
          stickySectionHeadersEnabled={false}
          ListEmptyComponent={empty}
        />
      ) : (
        <FlatList
          key={filter}
          style={styles.list}
          data={groups.find(({ key }) => key === filter)?.data ?? []}
          keyExtractor={entryKey}
          renderItem={renderLibraryEntry}
          ListEmptyComponent={empty}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  chipScroll: { flexGrow: 0 },
  chips: {
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  list: { flex: 1 },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
    fontSize: 16,
    fontWeight: "700",
  },
  status: { fontSize: 13, color: "#737373" },
  empty: { padding: 24, textAlign: "center", color: "#737373" },
});
