import { asc, desc } from "drizzle-orm";
import { db } from "../db/client";
import { caughtOurEye, gameOfTheMoment } from "../db/schema";
import type { FeaturedPick, FeaturedStore } from "./service";

async function findGameOfTheMoment(): Promise<FeaturedPick | null> {
  const [row] = await db
    .select({ gameId: gameOfTheMoment.gameId, blurb: gameOfTheMoment.blurb })
    .from(gameOfTheMoment)
    .orderBy(desc(gameOfTheMoment.id))
    .limit(1);
  return row ?? null;
}

async function saveGameOfTheMoment(pick: FeaturedPick): Promise<void> {
  // A new row each time, so the old picks stay as a history.
  await db.insert(gameOfTheMoment).values(pick);
}

async function findCaughtOurEye(): Promise<number[]> {
  const rows = await db
    .select({ gameId: caughtOurEye.gameId })
    .from(caughtOurEye)
    .orderBy(asc(caughtOurEye.position));
  return rows.map((row) => row.gameId);
}

async function saveCaughtOurEye(gameIds: number[]): Promise<void> {
  // Delete and insert in one transaction, so the app never sees a half-saved list.
  await db.transaction(async (tx) => {
    await tx.delete(caughtOurEye);
    if (gameIds.length === 0) return;
    await tx
      .insert(caughtOurEye)
      .values(gameIds.map((gameId, position) => ({ gameId, position })));
  });
}

export const featuredStore: FeaturedStore = {
  findGameOfTheMoment,
  saveGameOfTheMoment,
  findCaughtOurEye,
  saveCaughtOurEye,
};
