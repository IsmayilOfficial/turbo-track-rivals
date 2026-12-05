import { describe, it, expect } from "vitest";
import { initial, step, PLAYER_Y, ROAD_X } from "../game/racer";
describe("racer", () => {
  it("ends on collision", () => {
    const s = initial(); s.enemies.push({ x: s.x, y: PLAYER_Y, color: "" });
    step(s, 0.01, 0); expect(s.over).toBe(true);
  });
  it("keeps car on road", () => {
    const s = initial(); for (let i = 0; i < 100; i++) { s.enemies = []; step(s, 0.05, -1); }
    expect(s.x).toBeGreaterThanOrEqual(ROAD_X);
  });
});
