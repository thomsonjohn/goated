import { sql } from "drizzle-orm";
import {
  date,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const games = pgTable("games", {
  igdbId: integer("igdb_id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
  coverImageId: text("cover_image_id"),
  firstReleaseDate: date("first_release_date", { mode: "string" }),
  summary: text("summary"),
  platforms: text("platforms")
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),
  lastSyncedAt: timestamp("last_synced_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const genres = pgTable("genres", {
  igdbId: integer("igdb_id").primaryKey(),
  name: text("name").notNull(),
});

export const gameGenres = pgTable(
  "game_genres",
  {
    gameId: integer("game_id")
      .notNull()
      .references(() => games.igdbId, { onDelete: "cascade" }),
    genreId: integer("genre_id")
      .notNull()
      .references(() => genres.igdbId, { onDelete: "cascade" }),
  },
  (t) => [
    primaryKey({ columns: [t.gameId, t.genreId] }),
    index("game_genres_genre_id_idx").on(t.genreId),
  ],
);
