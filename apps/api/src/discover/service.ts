import type {
  DiscoverResponse,
  GameDetail,
  GameOfTheMoment,
  GameSummary,
} from "@squadron/shared";
import type { GamesService } from "../games/service";

export interface FeaturedPick {
  gameId: number;
  blurb: string | null;
}

export interface FeaturedStore {
  /** The game of the moment you picked most recently, if any. */
  findGameOfTheMoment(): Promise<FeaturedPick | null>;
  saveGameOfTheMoment(pick: FeaturedPick): Promise<void>;
  /** "What's caught our eye" game ids, in your order. */
  findCaughtOurEye(): Promise<number[]>;
  /** Replaces the whole list. */
  saveCaughtOurEye(gameIds: number[]): Promise<void>;
}

export type SetCaughtOurEyeResult =
  { ok: true; games: GameSummary[] } | { ok: false; missingIds: number[] };

export interface DiscoverService {
  getDiscover(): Promise<DiscoverResponse>;
  /** Returns null when IGDB has no game with that id. */
  setGameOfTheMoment(pick: FeaturedPick): Promise<GameOfTheMoment | null>;
  setCaughtOurEye(gameIds: number[]): Promise<SetCaughtOurEyeResult>;
}

interface DiscoverServiceDeps {
  games: GamesService;
  featured: FeaturedStore;
}

// The list only needs what a row shows, so leave out the long summary.
function toSummary(game: GameDetail): GameSummary {
  const { id, name, coverImageId, releaseYear, genres, platforms } = game;
  return { id, name, coverImageId, releaseYear, genres, platforms };
}

export function createDiscoverService(
  deps: DiscoverServiceDeps,
): DiscoverService {
  async function getGameOfTheMoment(): Promise<GameOfTheMoment | null> {
    const pick = await deps.featured.findGameOfTheMoment();
    if (!pick) return null;

    const game = await deps.games.getById(pick.gameId);
    if (!game) return null;
    return { blurb: pick.blurb, game };
  }

  async function getCaughtOurEye(): Promise<GameSummary[]> {
    const ids = await deps.featured.findCaughtOurEye();
    // Every game is already in Postgres (saving the list put it there),
    // so these are database reads, not IGDB calls.
    const games = await Promise.all(ids.map((id) => deps.games.getById(id)));
    return games.flatMap((game) => (game ? [toSummary(game)] : []));
  }

  return {
    async getDiscover() {
      const [gameOfTheMoment, caughtOurEye] = await Promise.all([
        getGameOfTheMoment(),
        getCaughtOurEye(),
      ]);
      return { gameOfTheMoment, caughtOurEye };
    },

    async setGameOfTheMoment(pick) {
      // getById also saves the game to Postgres, which the foreign key needs.
      const game = await deps.games.getById(pick.gameId);
      if (!game) return null;

      await deps.featured.saveGameOfTheMoment(pick);
      return { blurb: pick.blurb, game };
    },

    async setCaughtOurEye(gameIds) {
      // Same as above: make sure every game exists and is saved first.
      const games = await Promise.all(
        gameIds.map((id) => deps.games.getById(id)),
      );
      const missingIds = gameIds.filter((_id, index) => !games[index]);
      if (missingIds.length > 0) return { ok: false, missingIds };

      await deps.featured.saveCaughtOurEye(gameIds);
      return {
        ok: true,
        games: games.flatMap((game) => (game ? [toSummary(game)] : [])),
      };
    },
  };
}
