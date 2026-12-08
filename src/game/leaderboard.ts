import type { Difficulty, TrackId } from "./racer";

/** Built-in track id, or "custom" for the player's own designed track. */
export type BoardTrack = TrackId | "custom";
export const CUSTOM_TRACK: BoardTrack = "custom";

export type Leaderboard = Record<string, number>;

export const scoreKey = (track: BoardTrack, difficulty: Difficulty) => `${track}:${difficulty}`;

export function bestFor(board: Leaderboard, track: BoardTrack, difficulty: Difficulty): number {
  return board[scoreKey(track, difficulty)] ?? 0;
}

export function recordScore(board: Leaderboard, track: BoardTrack, difficulty: Difficulty, value: number): Leaderboard {
  const key = scoreKey(track, difficulty);
  const next = Math.max(0, Math.floor(value));
  return { ...board, [key]: Math.max(bestFor(board, track, difficulty), next) };
}

export function parseLeaderboard(raw: string | null): Leaderboard {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return Object.fromEntries(
      Object.entries(parsed)
        .filter((entry): entry is [string, number] => typeof entry[1] === "number" && Number.isFinite(entry[1]) && entry[1] >= 0)
        .map(([key, value]) => [key, Math.floor(value)]),
    );
  } catch {
    return {};
  }
}
