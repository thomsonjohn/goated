import type { LibraryEntry } from "@squadron/shared";

import { getFakeGame } from "./games";

function requireFakeGame(id: number) {
  const game = getFakeGame(id);

  if (!game) {
    throw new Error(`Missing fake game with ID ${id}`);
  }

  return game;
}

export const FAKE_LIBRARY: LibraryEntry[] = [
  {
    game: requireFakeGame(119133),
    status: "completed",
    rating: 10,
    minutesPlayed: 4320,
    startedAt: "2025-01-12",
    finishedAt: "2025-03-02",
    notes: null,
  },
  {
    game: requireFakeGame(325607),
    status: "want_to_play",
    rating: null,
    minutesPlayed: null,
    startedAt: null,
    finishedAt: null,
    notes: null,
  },
  {
    game: requireFakeGame(185258),
    status: "playing",
    rating: 8,
    minutesPlayed: 540,
    startedAt: "2026-11-14",
    finishedAt: null,
    notes: null,
  },
  {
    game: requireFakeGame(133923),
    status: "dropped",
    rating: 6,
    minutesPlayed: 300,
    startedAt: "2025-08-05",
    finishedAt: null,
    notes: null,
  },
  {
    game: requireFakeGame(119171),
    status: "on_hold",
    rating: 8,
    minutesPlayed: 1260,
    startedAt: "2026-06-20",
    finishedAt: null,
    notes: null,
  },
  {
    game: requireFakeGame(1033),
    status: "completed",
    rating: 9,
    minutesPlayed: 1500,
    startedAt: "2026-02-08",
    finishedAt: "2026-03-01",
    notes: null,
  },
];

export function getFakeLibraryEntry(gameId: number): LibraryEntry | undefined {
  return FAKE_LIBRARY.find((entry) => entry.game.id === gameId);
}
