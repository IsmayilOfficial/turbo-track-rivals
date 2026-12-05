// Pure game rules: no React, no DOM.
export const W = 400, H = 640, LANES = 3, ROAD_X = 50, ROAD_W = 300;
export const CAR_W = 44, CAR_H = 76;
export const STEER = 320, BASE_SPEED = 260, SPEED_GAIN = 6, MAX_SPEED = 700;

export type Enemy = { x: number; y: number; color: string };
export type State = {
  x: number; speed: number; dist: number; scroll: number;
  enemies: Enemy[]; spawnIn: number; over: boolean;
};
const COLORS = ["#e63946", "#2a9d8f", "#f4a261", "#457b9d", "#8338ec"];

export const laneX = (i: number) => ROAD_X + (ROAD_W / LANES) * (i + 0.5) - CAR_W / 2;
export const PLAYER_Y = H - CAR_H - 30;

export function initial(): State {
  return { x: laneX(1), speed: BASE_SPEED, dist: 0, scroll: 0, enemies: [], spawnIn: 1, over: false };
}

export const hit = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.abs(a.x - b.x) < CAR_W - 6 && Math.abs(a.y - b.y) < CAR_H - 8;

export function step(s: State, dt: number, dir: number, rnd = Math.random): void {
  if (s.over) return;
  s.speed = Math.min(MAX_SPEED, s.speed + SPEED_GAIN * dt);
  s.x = Math.max(ROAD_X + 4, Math.min(ROAD_X + ROAD_W - CAR_W - 4, s.x + dir * STEER * dt));
  s.dist += s.speed * dt;
  s.scroll = (s.scroll + s.speed * dt) % 80;
  s.spawnIn -= dt;
  if (s.spawnIn <= 0) {
    s.enemies.push({ x: laneX(Math.floor(rnd() * LANES)), y: -CAR_H, color: COLORS[Math.floor(rnd() * COLORS.length)]! });
    s.spawnIn = Math.max(0.45, 1.3 - s.speed / 900) + rnd() * 0.4;
  }
  for (const e of s.enemies) e.y += s.speed * 0.55 * dt;
  s.enemies = s.enemies.filter((e) => e.y < H + CAR_H);
  if (s.enemies.some((e) => hit(e, { x: s.x, y: PLAYER_Y }))) s.over = true;
}

export const score = (s: State) => Math.floor(s.dist / 10);
