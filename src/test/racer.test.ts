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

  it("makes Easy slower than Normal and Normal slower than Hard", () => {
    expect(initial("easy").speed).toBeLessThan(initial("normal").speed);
    expect(initial("normal").speed).toBeLessThan(initial("hard").speed);
  });

  it("spaces traffic further apart on Easy than Normal and Hard", () => {
    const easy = initial("easy");
    const normal = initial("normal");
    const hard = initial("hard");
    for (const s of [easy, normal, hard]) { s.spawnIn = 0; step(s, 0.01, 0, () => 0.5); }
    expect(easy.spawnIn).toBeGreaterThan(normal.spawnIn);
    expect(normal.spawnIn).toBeGreaterThan(hard.spawnIn);
  });
});
