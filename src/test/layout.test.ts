import { describe, expect, it } from "vitest";
import { initial, laneX, parseLayout, step, DEFAULT_LAYOUT, type CustomLayout } from "../game/racer";

describe("custom track layouts", () => {
  it("uses the chosen lane count", () => {
    expect(initial("normal", { ...DEFAULT_LAYOUT, lanes: 5 }).lanes).toBe(5);
  });
  it("places a designed obstacle in its lane once the score reaches it", () => {
    const l: CustomLayout = { ...DEFAULT_LAYOUT, lanes: 4, obstacles: [{ lane: 3, at: 50 }], density: 0.5 };
    const s = initial("easy", l); s.spawnIn = 999; s.x = laneX(0, 4);
    s.dist = 499; step(s, 0.001, 0);
    expect(s.enemies.filter((e) => e.kind === "cone")).toHaveLength(0);
    s.dist = 500; step(s, 0.001, 0);
    const cones = s.enemies.filter((e) => e.kind === "cone");
    expect(cones).toHaveLength(1);
    expect(cones[0]?.x).toBe(laneX(3, 4));
  });
  it("sweep pattern sends cars across lanes in order", () => {
    const s = initial("normal", { ...DEFAULT_LAYOUT, lanes: 3, obstacles: [], pattern: "alternating" });
    for (let i = 0; i < 3; i++) { s.spawnIn = 0; step(s, 0.001, 0, () => 0.99); }
    expect(s.enemies.map((e) => e.x)).toEqual([laneX(0, 3), laneX(1, 3), laneX(2, 3)]);
  });
  it("rejects malformed saved layouts and drops out-of-range obstacles", () => {
    expect(parseLayout("{bad")).toBeNull();
    const p = parseLayout(JSON.stringify({ lanes: 2, obstacles: [{ lane: 4, at: 10 }, { lane: 1, at: 10 }] }));
    expect(p?.obstacles).toEqual([{ lane: 1, at: 10 }]);
  });
});
