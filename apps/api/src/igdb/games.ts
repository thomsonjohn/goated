import type { GameDetail, GameSummary } from "@squadron/shared";
import { z } from "zod";
import type { IgdbClient } from "./client";

const IgdbGameSchema = z.object({
  id: z.number(),
  name: z.string(),
  slug: z.string(),
  summary: z.string().optional(),
  first_release_date: z.number().optional(),
  cover: z
    .object({
      image_id: z.string(),
    })
    .optional(),
  genres: z
    .array(
      z.object({
        id: z.number(),
        name: z.string(),
      }),
    )
    .optional(),
  platforms: z
    .array(
      z.object({
        name: z.string(),
      }),
    )
    .optional(),
  // Only asked for in search, to filter and rank the results.
  total_rating_count: z.number().optional(),
  hypes: z.number().optional(),
  keywords: z.array(z.object({ slug: z.string() })).optional(),
});

export type IgdbGame = z.infer<typeof IgdbGameSchema>;

const GAME_FIELD_LIST =
  "name, slug, summary, first_release_date, cover.image_id, genres.id, genres.name, platforms.name";
const GAME_FIELDS = `fields ${GAME_FIELD_LIST};`;
// Search also needs popularity and keywords, to drop fan games and rank the rest.
const SEARCH_FIELDS = `fields ${GAME_FIELD_LIST}, total_rating_count, hypes, keywords.slug;`;

// Ask IGDB for more than we show, because some get filtered out.
const SEARCH_POOL = 50;
const SEARCH_LIMIT = 20;

// IGDB editors tag fan-made and unlicensed games with these keywords.
// Compared without hyphens, so "fan-game" matches too.
const FAN_GAME_KEYWORDS = new Set([
  "unofficial",
  "fangame",
  "romhack",
  "homebrew",
]);

// IGDB game types that search shows: official, complete games.
// 0 Main Game, 2 Expansion, 4 Standalone Expansion, 8 Remake, 9 Remaster,
// 10 Expanded Game, 11 Port. Left out: 1 DLC, 3 Bundle, 5 Mod, 6 Episode,
// 7 Season, 12 Fork, 13 Pack/Addon, 14 Update.
const SEARCH_GAME_TYPES = [0, 2, 4, 8, 9, 10, 11];

// No editions (version_parent), and only the game types above.
const SEARCH_FILTER = `version_parent = null & game_type = (${SEARCH_GAME_TYPES.join(",")})`;

function isFanGame(game: IgdbGame): boolean {
  return (
    game.keywords?.some((keyword) =>
      FAN_GAME_KEYWORDS.has(keyword.slug.replace(/-/g, "")),
    ) ?? false
  );
}

// Ratings for released games, hypes (follows before release) for upcoming ones.
function popularity(game: IgdbGame): number {
  return (game.total_rating_count ?? 0) + (game.hypes ?? 0);
}

// Drops tagged fan games, then puts the best-known games first.
// sort is stable, so games with equal popularity keep IGDB's order.
export function pickOfficialGames(games: IgdbGame[]): IgdbGame[] {
  return games
    .filter((game) => !isFanGame(game))
    .sort((a, b) => popularity(b) - popularity(a))
    .slice(0, SEARCH_LIMIT);
}

function cleanSearchText(text: string): string {
  return text.replace(/["\\]/g, " ").trim();
}

export async function searchIgdbGames(
  igdb: IgdbClient,
  text: string,
): Promise<IgdbGame[]> {
  const clean = cleanSearchText(text);

  // 1. Full-text search: ranked by relevance, but only matches whole words.
  const searchBody = `search "${clean}"; ${SEARCH_FIELDS} where ${SEARCH_FILTER}; limit ${SEARCH_POOL};`;
  const results = z
    .array(IgdbGameSchema)
    .parse(await igdb.query("games", searchBody));
  if (results.length > 0) return pickOfficialGames(results);

  // 2. Fallback: names that contain the text anywhere ("zeld" finds Zelda).
  // ~ is case-insensitive, and * means "anything" before or after.
  const containsBody = `${SEARCH_FIELDS} where name ~ *"${clean}"* & ${SEARCH_FILTER}; sort total_rating_count desc; limit ${SEARCH_POOL};`;
  const contains = z
    .array(IgdbGameSchema)
    .parse(await igdb.query("games", containsBody));
  return pickOfficialGames(contains);
}

export async function getIgdbGame(
  igdb: IgdbClient,
  id: number,
): Promise<IgdbGame | null> {
  const body = `${GAME_FIELDS} where id = ${id};`;
  const [game] = z.array(IgdbGameSchema).parse(await igdb.query("games", body));
  return game ?? null;
}

export function releaseDate(game: IgdbGame): string | null {
  if (game.first_release_date === undefined) return null;
  return new Date(game.first_release_date * 1000).toISOString().slice(0, 10);
}

export function toGameSummary(game: IgdbGame): GameSummary {
  const date = releaseDate(game);
  return {
    id: game.id,
    name: game.name,
    coverImageId: game.cover?.image_id ?? null,
    releaseYear: date ? Number(date.slice(0, 4)) : null,
    genres: game.genres?.map((genre) => genre.name) ?? [],
    platforms: game.platforms?.map((platform) => platform.name) ?? [],
  };
}

export function toGameDetail(game: IgdbGame): GameDetail {
  return { ...toGameSummary(game), summary: game.summary ?? null };
}
