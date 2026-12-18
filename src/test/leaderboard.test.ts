import { describe, expect, it } from "vitest";
import { CUSTOM_TRACK, bestFor, parseLeaderboard, recordScore } from "../game/leaderboard";

describe("local leaderboard", () => {
  it("keeps best scores separate by track", () => {
    let board = recordScore({}, "city", "normal", 120);
    board = recordScore(board, "desert", "normal", 240);
    expect(bestFor(board, "city", "normal")).toBe(120);
    expect(bestFor(board, "desert", "normal")).toBe(240);
  });

  it("keeps best scores separate by difficulty", () => {
    let board = recordScore({}, "snow", "easy", 90);
    board = recordScore(board, "snow", "hard", 310);
    expect(bestFor(board, "snow", "easy")).toBe(90);
    expect(bestFor(board, "snow", "hard")).toBe(310);
  });

  it("replaces a score only when the new run is higher", () => {
    let board = recordScore({}, "city", "hard", 200);
    board = recordScore(board, "city", "hard", 150);
    expect(bestFor(board, "city", "hard")).toBe(200);
    board = recordScore(board, "city", "hard", 250);
    expect(bestFor(board, "city", "hard")).toBe(250);
  });

  it("ignores malformed saved data", () => {
    expect(parseLeaderboard("not json")).toEqual({});
    expect(parseLeaderboard('{"city:easy":120,"city:hard":-4,"snow:easy":"bad"}')).toEqual({ "city:easy": 120 });
  });
});

describe("custom track leaderboard", () => {
  it("records custom track scores separately from built-in tracks", () => {
    let b = recordScore({}, CUSTOM_TRACK, "hard", 300);
    b = recordScore(b, CUSTOM_TRACK, "hard", 120);
    expect(bestFor(b, CUSTOM_TRACK, "hard")).toBe(300);
    expect(bestFor(b, "city", "hard")).toBe(0);
  });
  it("preserves custom difficulty records after saving and reloading", () => {
    const board = recordScore(recordScore({}, CUSTOM_TRACK, "easy", 90), CUSTOM_TRACK, "hard", 310);
    const restored = parseLeaderboard(JSON.stringify(board));
    expect(bestFor(restored, CUSTOM_TRACK, "easy")).toBe(90);
    expect(bestFor(restored, CUSTOM_TRACK, "hard")).toBe(310);
    expect(bestFor(restored, CUSTOM_TRACK, "normal")).toBe(0);
  });
});
