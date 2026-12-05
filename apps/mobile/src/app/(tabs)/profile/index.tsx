import type { GameStatus } from "@squadron/shared";
import { Image } from "expo-image";
import { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import SettingsIcon from "@expo/material-symbols/settings.xml";
import { router, Stack } from "expo-router";

import { GameRow } from "@/components/GameRow";
import { FAKE_LIBRARY } from "@/fake/library";
import { FAKE_PROFILE } from "@/fake/profile";
import type { Colors } from "@/theme/colors";
import { useTheme } from "@/theme/ThemeProvider";

const PROFILE_STATS: { status: GameStatus; label: string }[] = [
  { status: "playing", label: "Playing" },
  { status: "completed", label: "Completed" },
  { status: "want_to_play", label: "Want to play" },
];

const stats = PROFILE_STATS.map(({ status, label }) => ({
  status,
  label,
  count: FAKE_LIBRARY.filter((entry) => entry.status === status).length,
}));

const recentlyCompleted = FAKE_LIBRARY.flatMap(
  ({ status, finishedAt, game }) =>
    status === "completed" && finishedAt ? [{ game, finishedAt }] : [],
)
  .sort((first, second) => second.finishedAt.localeCompare(first.finishedAt))
  .slice(0, 3);

function getInitials(displayName: string, username: string) {
  const words = displayName.trim().split(/\s+/);
  const first = words[0];
  const last = words.length > 1 ? words.at(-1) : undefined;

  return `${first?.[0] || username.charAt(0)}${last?.[0] ?? ""}`.toUpperCase();
}

export default function ProfileScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { displayName, username, avatarUrl, bio, isPublic } = FAKE_PROFILE;

  return (
    <SafeAreaView
      style={styles.container}
      edges={["left", "right"]}
      collapsable={false}
    >
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon={process.env.EXPO_OS === "ios" ? "gearshape" : SettingsIcon}
          accessibilityLabel="Settings"
          onPress={() => router.push("/settings")}
        />
      </Stack.Toolbar>

      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.content}
      >
        <View style={styles.profile}>
          {avatarUrl ? (
            <Image
              source={avatarUrl}
              style={styles.avatar}
              contentFit="cover"
            />
          ) : (
            <View
              style={styles.avatar}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              <Text style={styles.initials}>
                {getInitials(displayName, username)}
              </Text>
            </View>
          )}
          <Text accessibilityRole="header" style={styles.displayName}>
            {displayName}
          </Text>
          <Text style={styles.username}>@{username}</Text>
          {bio ? <Text style={styles.bio}>{bio}</Text> : null}
          <Text style={styles.visibility}>
            {isPublic ? "Public" : "Private"}
          </Text>
        </View>

        <View style={styles.stats}>
          {stats.map(({ status, label, count }) => (
            <View key={status} style={styles.stat}>
              <Text style={styles.count}>{count}</Text>
              <Text style={styles.statLabel}>{label}</Text>
            </View>
          ))}
        </View>

        <View>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            Recently completed
          </Text>
          {recentlyCompleted.length > 0 ? (
            recentlyCompleted.map(({ game }) => (
              <GameRow key={game.id} game={game} />
            ))
          ) : (
            <Text style={styles.empty}>No completed games yet.</Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scroll: { flex: 1 },
    content: { paddingVertical: 24, gap: 24 },
    profile: { alignItems: "center", gap: 4, paddingHorizontal: 16 },
    avatar: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: colors.surface,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 8,
    },
    initials: { fontSize: 28, fontWeight: "700", color: colors.primary },
    displayName: {
      fontSize: 24,
      fontWeight: "700",
      textAlign: "center",
      color: colors.text,
    },
    username: { fontSize: 14, color: colors.textMuted, textAlign: "center" },
    bio: {
      marginTop: 4,
      fontSize: 15,
      textAlign: "center",
      color: colors.text,
    },
    visibility: {
      marginTop: 4,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
      backgroundColor: colors.surfaceMuted,
      color: colors.text,
      fontSize: 12,
    },
    stats: { flexDirection: "row", gap: 8, paddingHorizontal: 16 },
    stat: {
      flex: 1,
      alignItems: "center",
      gap: 4,
      paddingHorizontal: 4,
      paddingVertical: 12,
      borderRadius: 8,
      backgroundColor: colors.surfaceMuted,
    },
    count: { fontSize: 20, fontWeight: "700", color: colors.text },
    statLabel: { fontSize: 13, color: colors.text, textAlign: "center" },
    sectionTitle: {
      paddingHorizontal: 16,
      marginBottom: 4,
      fontSize: 16,
      fontWeight: "700",
      color: colors.text,
    },
    empty: {
      paddingHorizontal: 16,
      paddingVertical: 12,
      color: colors.textMuted,
    },
  });
}
