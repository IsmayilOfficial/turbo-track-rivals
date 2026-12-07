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

export type TrafficPattern = "random" | "alternating" | "waves";
export const TRAFFIC_PATTERNS: Record<TrafficPattern, { name: string; description: string }> = {
  random: { name: "Random", description: "Cars appear in any lane" },
  alternating: { name: "Sweep", description: "Cars step across the lanes in order" },
  waves: { name: "Waves", description: "Bursts of cars, then a breather" },
};
/** Length of one custom layout loop, in score points; obstacles repeat each loop. */
export const LAYOUT_LENGTH = 500;
export const LAYOUT_ROWS = 10;
export const MIN_LANES = 2, MAX_LANES = 5;
export type Obstacle = { lane: number; at: number };
export type CustomLayout = {
  name: string; theme: TrackId; lanes: number; obstacles: Obstacle[];
  density: number; trafficSpeed: number; pattern: TrafficPattern;
};
export const DEFAULT_LAYOUT: CustomLayout = {
  name: "My Track", theme: "city", lanes: 4, obstacles: [{ lane: 0, at: 150 }, { lane: 3, at: 300 }],
  density: 1, trafficSpeed: 0.55, pattern: "random",
};
const clamp = (v: unknown, lo: number, hi: number, d: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d;

/** Parse stored layout JSON; returns null when missing or malformed. */
export function parseLayout(raw: string | null): CustomLayout | null {
  if (!raw) return null;
  try {
    const o = JSON.parse(raw) as Record<string, unknown>;
    if (!o || typeof o !== "object") return null;
    const lanes = Math.round(clamp(o["lanes"], MIN_LANES, MAX_LANES, 3));
    const theme = typeof o["theme"] === "string" && o["theme"] in TRACKS ? (o["theme"] as TrackId) : "city";
    const pattern = typeof o["pattern"] === "string" && o["pattern"] in TRAFFIC_PATTERNS ? (o["pattern"] as TrafficPattern) : "random";
    const obs = Array.isArray(o["obstacles"]) ? o["obstacles"] : [];
    const obstacles = obs
      .filter((b): b is Obstacle => !!b && typeof b === "object" && Number.isInteger((b as Obstacle).lane) && typeof (b as Obstacle).at === "number")
      .filter((b) => b.lane >= 0 && b.lane < lanes && b.at >= 0 && b.at < LAYOUT_LENGTH)
      .map((b) => ({ lane: b.lane, at: b.at }));
    const name = typeof o["name"] === "string" && o["name"].trim() ? o["name"].trim().slice(0, 24) : "My Track";
    return { name, theme, lanes, obstacles, pattern, density: clamp(o["density"], 0.5, 2, 1), trafficSpeed: clamp(o["trafficSpeed"], 0.3, 0.9, 0.55) };
  } catch { return null; }
}

export type Enemy = { x: number; y: number; color: string; kind?: "car" | "cone" };
export type State = {
  x: number; speed: number; dist: number; scroll: number;
  enemies: Enemy[]; spawnIn: number; over: boolean; difficulty: Difficulty;
  lanes: number; layout?: CustomLayout; obsLoop: number; obsIdx: number; spawnCount: number;
};
const COLORS = ["#e63946", "#2a9d8f", "#f4a261", "#457b9d", "#8338ec"];

export const laneX = (i: number, lanes = LANES) => ROAD_X + (ROAD_W / lanes) * (i + 0.5) - CAR_W / 2;
export const PLAYER_Y = H - CAR_H - 30;

export function initial(difficulty: Difficulty = "normal", layout?: CustomLayout): State {
  const lanes = layout?.lanes ?? LANES;
  const s: State = {
    x: laneX(Math.floor((lanes - 1) / 2), lanes),
    speed: BASE_SPEED * DIFFICULTIES[difficulty].speed,
    dist: 0,
    scroll: 0,
    enemies: [],
    spawnIn: 1,
    over: false,
    difficulty,
    lanes, obsLoop: 0, obsIdx: 0, spawnCount: 0,
  };
  if (layout) s.layout = { ...layout, obstacles: [...layout.obstacles].sort((a, b) => a.at - b.at) };
  return s;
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
  const L = s.layout;
  if (L && L.obstacles.length) {
    for (;;) {
      const o = L.obstacles[s.obsIdx];
      if (!o || score(s) < o.at + s.obsLoop * LAYOUT_LENGTH) break;
      s.enemies.push({ x: laneX(o.lane, s.lanes), y: -CAR_H, color: "#f97316", kind: "cone" });
      if (++s.obsIdx >= L.obstacles.length) { s.obsIdx = 0; s.obsLoop++; }
    }
  }
  s.spawnIn -= dt;
  if (s.spawnIn <= 0) {
    const pattern = L?.pattern ?? "random";
    const lane = pattern === "alternating" ? s.spawnCount % s.lanes : Math.floor(rnd() * s.lanes);
    s.enemies.push({ x: laneX(lane, s.lanes), y: -CAR_H, color: COLORS[Math.floor(rnd() * COLORS.length)]!, kind: "car" });
    s.spawnCount++;
    const base = (Math.max(0.32, (1.3 - s.speed / 900) * rules.spawn) + rnd() * 0.4 * rules.spawn) / (L?.density ?? 1);
    s.spawnIn = pattern === "waves" ? (s.spawnCount % 4 === 0 ? base * 3 : base * 0.45) : base;
  }
  const traffic = L?.trafficSpeed ?? 0.55;
  for (const e of s.enemies) e.y += s.speed * (e.kind === "cone" ? 1 : traffic) * dt;
  s.enemies = s.enemies.filter((e) => e.y < H + CAR_H);
  if (s.enemies.some((e) => hit(e, { x: s.x, y: PLAYER_Y }))) s.over = true;
}

export const score = (s: State) => Math.floor(s.dist / 10);
