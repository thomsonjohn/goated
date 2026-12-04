import { eq, sql } from "drizzle-orm";
import { db } from "../db/client";
import { gameGenres, games, genres } from "../db/schema";
import { releaseDate, type IgdbGame } from "../igdb/games";
import type { CachedGame, GameStore } from "./service";

async function find(id: number): Promise<CachedGame | null> {
  const [row] = await db.select().from(games).where(eq(games.igdbId, id));
  if (!row) return null;

  const genreRows = await db
    .select({ name: genres.name })
    .from(gameGenres)
    .innerJoin(genres, eq(gameGenres.genreId, genres.igdbId))
    .where(eq(gameGenres.gameId, id))
    .orderBy(genres.name);

  return {
    lastSyncedAt: row.lastSyncedAt,
    game: {
      id: row.igdbId,
      name: row.name,
      coverImageId: row.coverImageId,
      releaseYear: row.firstReleaseDate
        ? Number(row.firstReleaseDate.slice(0, 4))
        : null,
      genres: genreRows.map((genre) => genre.name),
      platforms: row.platforms,
      summary: row.summary,
    },
  };
}

async function save(game: IgdbGame): Promise<void> {
  const values = {
    igdbId: game.id,
    name: game.name,
    slug: game.slug,
    coverImageId: game.cover?.image_id ?? null,
    firstReleaseDate: releaseDate(game),
    summary: game.summary ?? null,
    platforms: game.platforms?.map((platform) => platform.name) ?? [],
    lastSyncedAt: new Date(),
  };
  const gameGenreList = game.genres ?? [];

  await db.transaction(async (tx) => {
    await tx
      .insert(games)
      .values(values)
      .onConflictDoUpdate({ target: games.igdbId, set: values });

    if (gameGenreList.length > 0) {
      await tx
        .insert(genres)
        .values(
          gameGenreList.map((genre) => ({
            igdbId: genre.id,
            name: genre.name,
          })),
        )
        .onConflictDoUpdate({
          target: genres.igdbId,
          set: { name: sql`excluded.name` },
        });
    }

    await tx.delete(gameGenres).where(eq(gameGenres.gameId, game.id));
    if (gameGenreList.length > 0) {
      await tx.insert(gameGenres).values(
        gameGenreList.map((genre) => ({
          gameId: game.id,
          genreId: genre.id,
        })),
      );
    }
  });
}

export const gameStore: GameStore = { find, save };
