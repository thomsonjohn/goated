import type { GameSummary } from "./games";

export const GAME_STATUSES = [
  "want_to_play",
  "playing",
  "completed",
  "dropped",
  "on_hold",
] as const;

export type GameStatus = (typeof GAME_STATUSES)[number];

export const STATUS_LABELS: Record<GameStatus, string> = {
  want_to_play: "Want to Play",
  playing: "Playing",
  completed: "Completed",
  dropped: "Dropped",
  on_hold: "On Hold",
};

export interface LibraryEntry {
  game: GameSummary;
  status: GameStatus;
  rating: number | null;
  minutesPlayed: number | null;
  startedAt: string | null;
  finishedAt: string | null;
  notes: string | null;
}
