// Pure game rules: no React, no DOM.
export const W = 400, H = 640, LANES = 3, ROAD_X = 50, ROAD_W = 300;
export const CAR_W = 44, CAR_H = 76;
export const STEER = 320, BASE_SPEED = 260, SPEED_GAIN = 6, MAX_SPEED = 700;

export type TrackId = "city" | "desert" | "snow";
export type Difficulty = "easy" | "normal" | "hard";
export type CarColorId = "yellow" | "red" | "blue" | "green" | "purple" | "white";
export type CarDesign = "classic" | "stripe" | "flame";

export const CAR_COLORS: Record<CarColorId, { name: string; value: string }> = {
  yellow: { name: "Yellow", value: "#ffb703" },
  red: { name: "Red", value: "#e63946" },
  blue: { name: "Blue", value: "#457b9d" },
  green: { name: "Green", value: "#2a9d8f" },
  purple: { name: "Purple", value: "#8338ec" },
  white: { name: "White", value: "#f1f1e6" },
};

export const CAR_DESIGNS: Record<CarDesign, { name: string; description: string }> = {
  classic: { name: "Classic", description: "A clean, single-color finish" },
  stripe: { name: "Racing Stripe", description: "A bold white center stripe" },
  flame: { name: "Flame", description: "A fiery decal on the hood" },
};

export const TRACKS: Record<TrackId, {
  name: string;
  description: string;
  ground: string;
  groundDetail: string;
  road: string;
  shoulderA: string;
  shoulderB: string;
  lane: string;
}> = {
  city: {
    name: "City Night",
    description: "Neon streets after dark",
    ground: "#111b35",
    groundDetail: "#1c2c4f",
    road: "#292c38",
    shoulderA: "#38bdf8",
    shoulderB: "#172554",
    lane: "#7dd3fc",
  },
  desert: {
    name: "Desert Sunset",
    description: "Sun-baked open highway",
    ground: "#d9903d",
    groundDetail: "#c47b32",
    road: "#51443f",
    shoulderA: "#fde68a",
    shoulderB: "#9a3412",
    lane: "#fff3c4",
  },
  snow: {
    name: "Snow Alpine",
    description: "A frosty mountain pass",
    ground: "#dbeafe",
    groundDetail: "#bfdbfe",
    road: "#465366",
    shoulderA: "#f8fafc",
    shoulderB: "#60a5fa",
    lane: "#e0f2fe",
  },
};

export const DIFFICULTIES: Record<Difficulty, {
  label: string;
  description: string;
  speed: number;
  gain: number;
  spawn: number;
}> = {
  easy: { label: "Easy", description: "Slower speed and lighter traffic", speed: 0.82, gain: 0.75, spawn: 1.3 },
  normal: { label: "Normal", description: "Balanced speed and traffic", speed: 1, gain: 1, spawn: 1 },
  hard: { label: "Hard", description: "Faster speed and heavier traffic", speed: 1.18, gain: 1.25, spawn: 0.72 },
};

export type Enemy = { x: number; y: number; color: string };
export type State = {
  x: number; speed: number; dist: number; scroll: number;
  enemies: Enemy[]; spawnIn: number; over: boolean; difficulty: Difficulty;
};
const COLORS = ["#e63946", "#2a9d8f", "#f4a261", "#457b9d", "#8338ec"];

export const laneX = (i: number) => ROAD_X + (ROAD_W / LANES) * (i + 0.5) - CAR_W / 2;
export const PLAYER_Y = H - CAR_H - 30;

export function initial(difficulty: Difficulty = "normal"): State {
  return {
    x: laneX(1),
    speed: BASE_SPEED * DIFFICULTIES[difficulty].speed,
    dist: 0,
    scroll: 0,
    enemies: [],
    spawnIn: 1,
    over: false,
    difficulty,
  };
}

export const hit = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.abs(a.x - b.x) < CAR_W - 6 && Math.abs(a.y - b.y) < CAR_H - 8;

export function step(s: State, dt: number, dir: number, rnd = Math.random): void {
  if (s.over) return;
  const rules = DIFFICULTIES[s.difficulty];
  s.speed = Math.min(MAX_SPEED * rules.speed, s.speed + SPEED_GAIN * rules.gain * dt);
  s.x = Math.max(ROAD_X + 4, Math.min(ROAD_X + ROAD_W - CAR_W - 4, s.x + dir * STEER * dt));
  s.dist += s.speed * dt;
  s.scroll = (s.scroll + s.speed * dt) % 80;
  s.spawnIn -= dt;
  if (s.spawnIn <= 0) {
    s.enemies.push({ x: laneX(Math.floor(rnd() * LANES)), y: -CAR_H, color: COLORS[Math.floor(rnd() * COLORS.length)]! });
    s.spawnIn = Math.max(0.32, (1.3 - s.speed / 900) * rules.spawn) + rnd() * 0.4 * rules.spawn;
  }
  for (const e of s.enemies) e.y += s.speed * 0.55 * dt;
  s.enemies = s.enemies.filter((e) => e.y < H + CAR_H);
  if (s.enemies.some((e) => hit(e, { x: s.x, y: PLAYER_Y }))) s.over = true;
}

export const score = (s: State) => Math.floor(s.dist / 10);
