import { describe, expect, it } from "vitest";
import { validateGeneratedTrack } from "../game/generated-track";
import { DEFAULT_LAYOUT, initial } from "../game/racer";
const track = { ...DEFAULT_LAYOUT, lanes: 3, obstacles: [{ lane: 0, at: 50 }, { lane: 2, at: 150 }] };
describe("AI track validation", () => {
  it("keeps generated lanes, traffic and cones playable in the game", () => {
    const layout = validateGeneratedTrack(track);
    const state = initial("hard", layout);
    expect(state.lanes).toBe(3);
    expect(state.layout?.pattern).toBe("random");
    expect(state.layout?.obstacles).toEqual(track.obstacles);
  });
  it("never closes every lane on a cone row", () => {
    const layout = validateGeneratedTrack({ ...track, obstacles: [0, 1, 2].map((lane) => ({ lane, at: 50 })) });
    expect(layout.obstacles).toHaveLength(2);
  });
  it("removes duplicate cones and cones outside the chosen lanes", () => {
    expect(validateGeneratedTrack({ ...track, obstacles: [{ lane: 0, at: 50 }, { lane: 0, at: 50 }, { lane: 4, at: 50 }] }).obstacles).toEqual([{ lane: 0, at: 50 }]);
  });
  it("rejects invalid traffic, lane counts and non-editor cone positions", () => {
    expect(() => validateGeneratedTrack({ ...track, lanes: 6 })).toThrow();
    expect(() => validateGeneratedTrack({ ...track, density: 9 })).toThrow();
    expect(() => validateGeneratedTrack({ ...track, obstacles: [{ lane: 0, at: 12 }] })).toThrow();
  });
});
