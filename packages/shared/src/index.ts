export const APP_NAME = "Goated";

export const GAME_STATUSES = [
  "want_to_play",
  "playing",
  "completed",
  "dropped",
  "on_hold",
] as const;

export type GameStatus = (typeof GAME_STATUSES)[number];
