export interface GameSummary {
  id: number;
  name: string;
  coverImageId: string | null;
  releaseYear: number | null;
  genres: string[];
  platforms: string[];
}

export interface GameDetail extends GameSummary {
  summary: string | null;
}

export type CoverSize = "cover_small" | "cover_big" | "720p";

export function coverUrl(
  imageId: string,
  size: CoverSize = "cover_big",
): string {
  return `https://images.igdb.com/igdb/image/upload/t_${size}/${imageId}.jpg`;
}
