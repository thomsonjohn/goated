import { z } from "zod";
import type { GameDetail, GameSummary } from "./games";

export interface GameOfTheMoment {
  blurb: string | null;
  game: GameDetail;
}

export interface DiscoverResponse {
  gameOfTheMoment: GameOfTheMoment | null;
  caughtOurEye: GameSummary[]; // "What's caught our eye", in your order
}

export const CAUGHT_OUR_EYE_MAX = 10;

export const SetGameOfTheMomentSchema = z.object({
  gameId: z.number().int().positive(),
  blurb: z.string().trim().min(1).max(280).optional(),
});

export type SetGameOfTheMomentInput = z.infer<typeof SetGameOfTheMomentSchema>;

export const SetCaughtOurEyeSchema = z.object({
  gameIds: z
    .array(z.number().int().positive())
    .max(CAUGHT_OUR_EYE_MAX)
    .refine((ids) => new Set(ids).size === ids.length, {
      message: "Each game can only be in the list once",
    }),
});

export type SetCaughtOurEyeInput = z.infer<typeof SetCaughtOurEyeSchema>;
