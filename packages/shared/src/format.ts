/** 1 to 10 rating as five stars in half steps: 7 -> "★★★½☆" */
export function ratingToStars(rating: number): string {
  const full = Math.floor(rating / 2);
  const half = rating % 2 === 1;
  const empty = 5 - full - (half ? 1 : 0);
  return "★".repeat(full) + (half ? "½" : "") + "☆".repeat(empty);
}

export function formatPlaytime(minutes: number): string {
  const hours = Math.floor(minutes / 6) / 10;
  return `${hours}h`;
}
