import { createFileRoute } from "@tanstack/react-router";
import { Building2, CarFront, Check, Map as MapIcon, Pause, Play, RotateCcw, PenTool, Snowflake, Sparkles, Sun, Trophy, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  W, H, ROAD_X, ROAD_W, CAR_W, CAR_H, PLAYER_Y, TRACKS, DIFFICULTIES, CAR_COLORS, CAR_DESIGNS,
  initial, step, score, parseLayout, DEFAULT_LAYOUT, type CustomLayout, type State, type TrackId, type Difficulty, type CarColorId, type CarDesign,
} from "../game/racer";
import { TrackEditor } from "../components/TrackEditor";
import { AITrackGenerator } from "../components/AITrackGenerator";
import { RunCoach } from "../components/RunCoach";
import { Button } from "../components/ui/button";
import { CUSTOM_TRACK, bestFor, parseLeaderboard, recordScore, scoreKey, type Leaderboard } from "../game/leaderboard";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Turbo Lane — 2D Car Racing" },
      { name: "description", content: "Choose a themed track and difficulty, then dodge traffic in a fast 2D car racing game." },
      { property: "og:title", content: "Turbo Lane — 2D Car Racing" },
      { property: "og:description", content: "Race through City Night, Desert Sunset, and Snow Alpine in Turbo Lane." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Game,
});

const TRACK_ICONS: Record<TrackId, LucideIcon> = { city: Building2, desert: Sun, snow: Snowflake };
const TRACK_IDS = Object.keys(TRACKS) as TrackId[];
const DIFFICULTY_IDS = Object.keys(DIFFICULTIES) as Difficulty[];
const CAR_COLOR_IDS = Object.keys(CAR_COLORS) as CarColorId[];
const CAR_DESIGN_IDS = Object.keys(CAR_DESIGNS) as CarDesign[];
const LEADERBOARD_STORAGE_KEY = "racer-leaderboard";
const LAYOUT_STORAGE_KEY = "racer-custom-track";

function drawCar(c: CanvasRenderingContext2D, x: number, y: number, color: string, design: CarDesign = "classic", player = false) {
  c.fillStyle = "#111";
  for (const [dx, dy] of [[-4, 10], [CAR_W - 2, 10], [-4, CAR_H - 26], [CAR_W - 2, CAR_H - 26]] as const) c.fillRect(x + dx, y + dy, 6, 16);
  c.fillStyle = color; c.beginPath(); c.roundRect(x, y, CAR_W, CAR_H, 10); c.fill();
  if (design === "stripe") { c.fillStyle = "#fff"; c.fillRect(x + CAR_W / 2 - 3, y, 6, CAR_H); }
  if (design === "flame") {
    const hoodY = player ? y + 2 : y + CAR_H - 2;
    const direction = player ? 1 : -1;
    c.fillStyle = "#e63946"; c.beginPath();
    c.moveTo(x + 7, hoodY); c.lineTo(x + 12, hoodY + direction * 13); c.lineTo(x + 17, hoodY + direction * 7);
    c.lineTo(x + 22, hoodY + direction * 16); c.lineTo(x + 27, hoodY + direction * 7);
    c.lineTo(x + 32, hoodY + direction * 13); c.lineTo(x + 37, hoodY); c.closePath(); c.fill();
    c.fillStyle = "#fde047"; c.beginPath();
    c.moveTo(x + 13, hoodY); c.lineTo(x + 18, hoodY + direction * 8); c.lineTo(x + 22, hoodY + direction * 11);
    c.lineTo(x + 26, hoodY + direction * 8); c.lineTo(x + 31, hoodY); c.closePath(); c.fill();
  }
  c.fillStyle = "rgba(20,30,50,.85)";
  c.fillRect(x + 7, y + (player ? 16 : 46), CAR_W - 14, 14); c.fillRect(x + 7, y + (player ? 52 : 14), CAR_W - 14, 10);
}

function CarPreview({ color, design }: { color: CarColorId; design: CarDesign }) {
  const previewRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = previewRef.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, 144, 144);
    c.save(); c.scale(1.6, 1.6);
    drawCar(c, 23, 7, CAR_COLORS[color].value, design, true);
    c.restore();
  }, [color, design]);
  return <canvas ref={previewRef} width={144} height={144} role="img" aria-label={`${CAR_COLORS[color].name} ${CAR_DESIGNS[design].name} car preview`} className="h-36 w-36 rounded-lg bg-game-foreground/5" />;
}

function drawScene(c: CanvasRenderingContext2D, s: State, trackId: TrackId, carColor: CarColorId, carDesign: CarDesign) {
  const track = TRACKS[trackId];
  c.fillStyle = track.ground; c.fillRect(0, 0, W, H);
  for (let y = -80 + s.scroll; y < H; y += 80) {
    c.fillStyle = track.groundDetail;
    c.fillRect(0, y, ROAD_X, 40); c.fillRect(ROAD_X + ROAD_W, y + 40, ROAD_X, 40);
    if (trackId === "city") {
      c.fillStyle = track.lane;
      c.fillRect(10, y + 8, 5, 8); c.fillRect(26, y + 22, 5, 8);
      c.fillRect(W - 15, y + 48, 5, 8); c.fillRect(W - 31, y + 62, 5, 8);
    } else if (trackId === "desert") {
      c.fillStyle = "#556b2f";
      c.fillRect(20, y + 10, 5, 20); c.fillRect(15, y + 15, 15, 5);
      c.fillRect(W - 25, y + 52, 5, 20); c.fillRect(W - 30, y + 57, 15, 5);
    } else {
      c.fillStyle = "#315c55";
      c.beginPath(); c.moveTo(24, y + 6); c.lineTo(10, y + 32); c.lineTo(38, y + 32); c.fill();
      c.beginPath(); c.moveTo(W - 24, y + 46); c.lineTo(W - 38, y + 72); c.lineTo(W - 10, y + 72); c.fill();
    }
  }
  c.fillStyle = track.road; c.fillRect(ROAD_X, 0, ROAD_W, H);
  let n = 0;
  for (let y = -80 + s.scroll; y < H; y += 40, n++) {
    c.fillStyle = n % 2 ? track.shoulderA : track.shoulderB;
    c.fillRect(ROAD_X - 8, y, 8, 40); c.fillRect(ROAD_X + ROAD_W, y, 8, 40);
  }
  c.fillStyle = track.lane;
  for (let i = 1; i < s.lanes; i++) for (let y = -80 + s.scroll; y < H; y += 80) c.fillRect(ROAD_X + (ROAD_W / s.lanes) * i - 3, y, 6, 44);
  s.enemies.forEach((e) => {
    if (e.kind !== "cone") { drawCar(c, e.x, e.y, e.color); return; }
    const cx = e.x + CAR_W / 2, by = e.y + CAR_H - 10;
    c.fillStyle = "#f97316"; c.beginPath(); c.moveTo(cx, by - 46); c.lineTo(cx - 18, by); c.lineTo(cx + 18, by); c.fill();
    c.fillStyle = "#fff"; c.fillRect(cx - 10, by - 24, 20, 6);
    c.fillStyle = "#7c2d12"; c.fillRect(cx - 22, by, 44, 6);
  });
  drawCar(c, s.x, PLAYER_Y, CAR_COLORS[carColor].value, carDesign, true);
  c.fillStyle = "rgba(0,0,0,.65)"; c.fillRect(0, 0, W, 40); c.fillRect(0, H - 24, W, 24);
  c.fillStyle = "#fff"; c.font = "bold 16px monospace";
  c.fillText(`SCORE ${score(s)}`, 12, 26); c.fillText(`${Math.round(s.speed / 3)} km/h`, W - 110, 26);
  c.font = "bold 11px monospace";
  c.fillText(`${(s.layout?.name ?? track.name).toUpperCase()} · ${DIFFICULTIES[s.difficulty].label.toUpperCase()}`, 12, H - 8);
}

function TrackSwatch({ trackId }: { trackId: TrackId }) {
  const track = TRACKS[trackId];
  return (
    <span aria-hidden="true" className="relative h-12 w-16 shrink-0 overflow-hidden rounded" style={{ backgroundColor: track.ground }}>
      <span className="absolute inset-y-0 left-1/2 w-8 -translate-x-1/2" style={{ backgroundColor: track.road }} />
      <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2" style={{ background: `repeating-linear-gradient(to bottom, ${track.lane} 0 6px, transparent 6px 11px)` }} />
      <span className="absolute inset-y-0 left-4 w-1" style={{ backgroundColor: track.shoulderA }} />
      <span className="absolute inset-y-0 right-4 w-1" style={{ backgroundColor: track.shoulderB }} />
    </span>
  );
}

function Game() {
  const ref = useRef<HTMLCanvasElement>(null);
  const st = useRef<State>(initial());
  const keys = useRef({ l: false, r: false });
  const [phase, setPhase] = useState<"select" | "garage" | "leaderboard" | "play" | "paused" | "over" | "coach" | "editor">("select");
  const [trackId, setTrackId] = useState<TrackId>("city");
  const [difficulty, setDifficulty] = useState<Difficulty>("normal");
  const [carColor, setCarColor] = useState<CarColorId>("yellow");
  const [carDesign, setCarDesign] = useState<CarDesign>("classic");
  const [final, setFinal] = useState(0);
  const [best, setBest] = useState(0);
  const [leaderboard, setLeaderboard] = useState<Leaderboard>({});
  const [layout, setLayout] = useState<CustomLayout | null>(null);
  const [useCustom, setUseCustom] = useState(false);
  const [generating, setGenerating] = useState(false);
  const drawTrack: TrackId = useCustom && layout ? layout.theme : trackId;
  const trackName = useCustom && layout ? layout.name : TRACKS[trackId].name;

  useEffect(() => {
    setBest(Number(localStorage.getItem("racer-best") || 0));
    setLeaderboard(parseLeaderboard(localStorage.getItem(LEADERBOARD_STORAGE_KEY)));
    setLayout(parseLayout(localStorage.getItem(LAYOUT_STORAGE_KEY)));
  }, []);
  function saveLayout(l: CustomLayout) {
    localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(l)); setLayout(l); setUseCustom(true);
    st.current = initial(difficulty, l); keys.current = { l: false, r: false }; setPhase("play");
  }

  function start() { if (generating || phase === "play" || phase === "paused" || phase === "garage" || phase === "leaderboard" || phase === "editor" || phase === "coach") return; restart(); }
  function restart() { st.current = initial(difficulty, useCustom && layout ? layout : undefined); keys.current = { l: false, r: false }; setPhase("play"); }
  function openMenu() { st.current = initial(difficulty); keys.current = { l: false, r: false }; setFinal(0); setPhase("select"); }
  function selectDifficulty(id: Difficulty) { setDifficulty(id); if (phase === "select") st.current = initial(id); }
  function openGarage() { keys.current = { l: false, r: false }; setPhase("garage"); }
  function openLeaderboard() { keys.current = { l: false, r: false }; setPhase("leaderboard"); }
  function togglePause() {
    if (phase === "play") { keys.current = { l: false, r: false }; setPhase("paused"); }
    else if (phase === "paused") setPhase("play");
  }

  useEffect(() => {
    const set = (v: boolean) => (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea, select")) return;
      if (["ArrowLeft", "a", "A"].includes(e.key)) keys.current.l = v;
      if (["ArrowRight", "d", "D"].includes(e.key)) keys.current.r = v;
      if (v && (e.key === "Escape" || e.key === "p" || e.key === "P")) { e.preventDefault(); togglePause(); }
      if (v && (e.key === " " || e.key === "Enter")) { e.preventDefault(); start(); }
    };
    const d = set(true), u = set(false);
    window.addEventListener("keydown", d); window.addEventListener("keyup", u);
    return () => { window.removeEventListener("keydown", d); window.removeEventListener("keyup", u); };
  });

  useEffect(() => {
    const release = () => {
      keys.current = { l: false, r: false };
      setPhase((current) => current === "play" ? "paused" : current);
    };
    const visibility = () => { if (document.hidden) release(); };
    window.addEventListener("blur", release);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.removeEventListener("blur", release);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  useEffect(() => {
    let raf = 0, last = performance.now();
    const loop = (t: number) => {
      const dt = Math.min((t - last) / 1000, 0.05); last = t;
      const s = st.current;
      if (phase === "play") {
        step(s, dt, (keys.current.r ? 1 : 0) - (keys.current.l ? 1 : 0));
        if (s.over) {
          const sc = score(s); setFinal(sc); setPhase("over");
          const b = Math.max(sc, Number(localStorage.getItem("racer-best") || 0));
          localStorage.setItem("racer-best", String(b)); setBest(b);
          const saved = parseLeaderboard(localStorage.getItem(LEADERBOARD_STORAGE_KEY));
          const updated = recordScore(saved, s.layout ? CUSTOM_TRACK : trackId, s.difficulty, sc);
          localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(updated)); setLeaderboard(updated);
        }
      }
      const c = ref.current?.getContext("2d");
      if (c) drawScene(c, s, drawTrack, carColor, carDesign);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [phase, trackId, drawTrack, carColor, carDesign]);

  const hold = (k: "l" | "r", v: boolean) => (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (v) e.currentTarget.setPointerCapture(e.pointerId);
    keys.current[k] = v && phase === "play";
  };

  return (
    <main className="mobile-racer flex min-h-screen flex-col items-center justify-center gap-4 bg-game-background p-4 font-mono text-game-foreground">
      <h1 className="text-3xl font-black tracking-widest text-game-accent">TURBO LANE</h1>
      <div className="race-board relative w-full max-w-[400px]">
        <canvas ref={ref} width={W} height={H} data-scene-ready className="block w-full rounded-lg border-4 border-game-accent" />
        {phase === "play" && (
          <Button variant="ghost" onClick={togglePause} aria-label="Pause" className="absolute left-1/2 top-1.5 h-11 w-11 -translate-x-1/2 rounded bg-game-background/85 text-game-foreground"><Pause className="size-4" /></Button>
        )}
        {phase === "select" && (
          <div inert={generating} className="absolute inset-0 overflow-y-auto rounded-lg bg-game-background/95 p-5">
            <div className="flex min-h-full flex-col justify-center gap-4">
              <div className="text-center">
                <p className="text-xs font-bold tracking-[0.25em] text-game-accent">RACE SETUP</p>
                <h2 className="mt-1 text-2xl font-bold">Choose your track</h2>
              </div>
              <div role="group" aria-label="Track" className="grid gap-2">
                {TRACK_IDS.map((id) => {
                  const Icon = TRACK_ICONS[id];
                  const selected = !useCustom && trackId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => { setTrackId(id); setUseCustom(false); }}
                      className={`flex items-center gap-3 rounded-lg border-2 p-2 text-left ${selected ? "border-game-accent bg-game-accent/10" : "border-game-foreground/15 bg-game-foreground/5"}`}
                    >
                      <TrackSwatch trackId={id} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold">{TRACKS[id].name}</span>
                        <span className="block text-[11px] text-game-muted">{TRACKS[id].description}</span>
                      </span>
                      <Icon className={`size-5 shrink-0 ${selected ? "text-game-accent" : "text-game-muted"}`} />
                    </button>
                  );
                })}
                {layout && (
                  <button type="button" aria-pressed={useCustom} onClick={() => setUseCustom(true)}
                    className={`flex items-center gap-3 rounded-lg border-2 p-2 text-left ${useCustom ? "border-game-accent bg-game-accent/10" : "border-game-foreground/15 bg-game-foreground/5"}`}>
                    <TrackSwatch trackId={layout.theme} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold">{layout.name}</span>
                      <span className="block text-[11px] text-game-muted">Your design · {layout.lanes} lanes · {layout.obstacles.length} obstacles</span>
                    </span>
                    <PenTool className={`size-5 shrink-0 ${useCustom ? "text-game-accent" : "text-game-muted"}`} />
                  </button>
                )}
                <button type="button" onClick={() => setPhase("editor")} className="flex items-center justify-center gap-2 rounded-lg border-2 border-dashed border-game-foreground/25 p-2 text-sm font-bold"><PenTool className="size-4" />{layout ? "Edit my track" : "Design your own track"}</button>
              </div>
              <fieldset>
                <legend className="mb-2 text-xs font-bold uppercase tracking-widest text-game-muted">Difficulty</legend>
                <div className="grid grid-cols-3 gap-2">
                  {DIFFICULTY_IDS.map((id) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={difficulty === id}
                      onClick={() => selectDifficulty(id)}
                      className={`rounded border-2 px-2 py-2 text-sm font-bold ${difficulty === id ? "border-game-accent bg-game-accent text-game-accent-foreground" : "border-game-foreground/15 bg-game-foreground/5"}`}
                    >
                      {DIFFICULTIES[id].label}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-center text-[11px] text-game-muted">{DIFFICULTIES[difficulty].description}</p>
              </fieldset>
              <button onClick={start} className="flex items-center justify-center gap-2 rounded bg-game-accent px-4 py-3 font-bold text-game-accent-foreground"><Play className="size-4" />Start race</button>
              <AITrackGenerator difficulty={difficulty} onPlay={saveLayout} onBusy={setGenerating} />
              <div className="grid grid-cols-2 gap-2">
                <button onClick={openGarage} className="flex items-center justify-center gap-2 rounded border-2 border-game-accent px-3 py-2 text-sm font-bold text-game-accent"><CarFront className="size-4" />Garage</button>
                <button onClick={openLeaderboard} className="flex items-center justify-center gap-2 rounded border-2 border-game-accent px-3 py-2 text-sm font-bold text-game-accent"><Trophy className="size-4" />Leaderboard</button>
              </div>
              <div className="text-center text-xs text-game-muted">
                <p>{CAR_COLORS[carColor].name} · {CAR_DESIGNS[carDesign].name} · Best {best}</p>
                <p className="mt-1">← → or A / D to steer · Esc / P to pause</p>
              </div>
            </div>
          </div>
        )}
        {phase === "leaderboard" && (
          <div className="absolute inset-0 overflow-y-auto rounded-lg bg-game-background/95 p-5">
            <div className="flex min-h-full flex-col justify-center gap-5">
              <div className="text-center">
                <Trophy className="mx-auto mb-2 size-7 text-game-accent" />
                <p className="text-xs font-bold tracking-[0.25em] text-game-accent">LOCAL RECORDS</p>
                <h2 className="mt-1 text-2xl font-bold">Leaderboard</h2>
                <p className="mt-1 text-xs text-game-muted">Your best run for every setup</p>
              </div>
              <table className="w-full border-collapse text-center text-xs">
                <caption className="sr-only">Best scores by track and difficulty</caption>
                <thead>
                  <tr className="text-game-muted">
                    <th scope="col" className="p-2 text-left">Track</th>
                    {DIFFICULTY_IDS.map((id) => <th scope="col" key={id} className="p-2">{DIFFICULTIES[id].label}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {TRACK_IDS.map((id) => (
                    <tr key={id} className="border-t border-game-foreground/15">
                      <th scope="row" className="p-3 text-left font-bold">{TRACKS[id].name}</th>
                      {DIFFICULTY_IDS.map((difficultyId) => {
                        const savedScore = leaderboard[scoreKey(id, difficultyId)];
                        return <td key={difficultyId} className={`p-3 font-bold ${!useCustom && id === trackId && difficultyId === difficulty ? "text-game-accent" : ""}`}>{savedScore ?? "—"}</td>;
                      })}
                    </tr>
                  ))}
                  {layout && (
                    <tr className="border-t border-game-foreground/15">
                      <th scope="row" className="p-3 text-left font-bold"><span className="flex items-center gap-1"><PenTool className="size-3 shrink-0 text-game-accent" /><span className="truncate">{layout.name}</span></span></th>
                      {DIFFICULTY_IDS.map((difficultyId) => {
                        const savedScore = leaderboard[scoreKey(CUSTOM_TRACK, difficultyId)];
                        return <td key={difficultyId} className={`p-3 font-bold ${useCustom && difficultyId === difficulty ? "text-game-accent" : ""}`}>{savedScore ?? "—"}</td>;
                      })}
                    </tr>
                  )}
                </tbody>
              </table>
              <p className="text-center text-xs text-game-muted">Overall best: {best}</p>
              <button onClick={openMenu} className="flex items-center justify-center gap-2 rounded bg-game-accent px-6 py-3 font-bold text-game-accent-foreground"><Check className="size-4" />Back to setup</button>
              <p className="text-center text-[11px] text-game-muted">Scores are saved only in this browser.</p>
            </div>
          </div>
        )}
        {phase === "garage" && (
          <div className="absolute inset-0 overflow-y-auto rounded-lg bg-game-background/95 p-5">
            <div className="flex min-h-full flex-col justify-center gap-4">
              <div className="text-center">
                <p className="text-xs font-bold tracking-[0.25em] text-game-accent">TURBO GARAGE</p>
                <h2 className="mt-1 text-2xl font-bold">Build your car</h2>
              </div>
              <div className="flex justify-center"><CarPreview color={carColor} design={carDesign} /></div>
              <fieldset>
                <legend className="mb-2 text-xs font-bold uppercase tracking-widest text-game-muted">Paint color</legend>
                <div className="grid grid-cols-3 gap-2">
                  {CAR_COLOR_IDS.map((id) => (
                    <button
                      key={id}
                      type="button"
                      aria-label={`${CAR_COLORS[id].name} paint`}
                      aria-pressed={carColor === id}
                      onClick={() => setCarColor(id)}
                      className={`flex items-center justify-center gap-2 rounded border-2 px-2 py-2 text-xs font-bold ${carColor === id ? "border-game-accent bg-game-accent/10" : "border-game-foreground/15 bg-game-foreground/5"}`}
                    >
                      <span aria-hidden="true" className="size-5 rounded-full border border-game-foreground/20" style={{ backgroundColor: CAR_COLORS[id].value }} />
                      {CAR_COLORS[id].name}
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend className="mb-2 text-xs font-bold uppercase tracking-widest text-game-muted">Design</legend>
                <div className="grid grid-cols-3 gap-2">
                  {CAR_DESIGN_IDS.map((id) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={carDesign === id}
                      onClick={() => setCarDesign(id)}
                      className={`rounded border-2 px-2 py-2 text-xs font-bold ${carDesign === id ? "border-game-accent bg-game-accent text-game-accent-foreground" : "border-game-foreground/15 bg-game-foreground/5"}`}
                    >
                      {CAR_DESIGNS[id].name}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-center text-[11px] text-game-muted">{CAR_DESIGNS[carDesign].description}</p>
              </fieldset>
              <button onClick={() => setPhase("select")} className="flex items-center justify-center gap-2 rounded bg-game-accent px-6 py-3 font-bold text-game-accent-foreground"><Check className="size-4" />Done</button>
              <p className="text-center text-xs text-game-muted">Your car is ready for the next race.</p>
            </div>
          </div>
        )}
        {phase === "paused" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-lg bg-game-background/85 p-6 text-center">
            <p className="text-2xl font-bold">PAUSED</p>
            <p className="text-sm text-game-muted">{trackName} · {DIFFICULTIES[difficulty].label}</p>
            <p className="text-sm text-game-muted">Score: {score(st.current)}</p>
            <button onClick={togglePause} className="flex w-44 items-center justify-center gap-2 rounded bg-game-accent px-6 py-3 font-bold text-game-accent-foreground"><Play className="size-4" />Resume</button>
            <button onClick={restart} className="flex w-44 items-center justify-center gap-2 rounded border-2 border-game-accent px-6 py-3 font-bold text-game-accent"><RotateCcw className="size-4" />Restart</button>
            <button onClick={openMenu} className="flex w-44 items-center justify-center gap-2 rounded bg-game-foreground/10 px-6 py-3 text-sm font-bold"><MapIcon className="size-4" />Change track</button>
            <p className="text-xs text-game-muted">Esc or P to resume</p>
          </div>
        )}
        {phase === "over" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-lg bg-game-background/85 p-6 text-center">
            <p className="text-2xl font-bold">CRASH!</p>
            <p className="text-sm text-game-muted">{trackName} · {DIFFICULTIES[difficulty].label}</p>
            <p>Score: {final}</p>
            <p className="text-sm text-game-muted">Track best: {bestFor(leaderboard, useCustom && layout ? CUSTOM_TRACK : trackId, difficulty)}</p>
            <p className="text-sm text-game-muted">Overall best: {best}</p>
            <button onClick={start} className="flex w-44 items-center justify-center gap-2 rounded bg-game-accent px-6 py-3 font-bold text-game-accent-foreground"><RotateCcw className="size-4" />Race again</button>
            <button onClick={openMenu} className="flex w-44 items-center justify-center gap-2 rounded border-2 border-game-accent px-6 py-3 font-bold text-game-accent"><MapIcon className="size-4" />Change track</button>
            <button onClick={openLeaderboard} className="flex w-44 items-center justify-center gap-2 rounded bg-game-foreground/10 px-6 py-3 text-sm font-bold"><Trophy className="size-4" />Leaderboard</button>
            <button onClick={() => setPhase("coach")} className="flex w-44 items-center justify-center gap-2 rounded bg-game-foreground/10 px-6 py-3 text-sm font-bold"><Sparkles className="size-4" />AI driving tips</button>
          </div>
        )}
        {phase === "editor" && <TrackEditor initial={layout ?? DEFAULT_LAYOUT} onSave={saveLayout} onCancel={() => setPhase("select")} />}
        {phase === "coach" && <RunCoach track={trackId} difficulty={difficulty} score={final} trackBest={bestFor(leaderboard, trackId, difficulty)} onBack={() => setPhase("over")} />}
        {generating && <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-lg bg-game-background/95 p-5 text-center"><Sparkles className="size-8 text-game-accent motion-safe:animate-pulse" /><p className="font-bold">Designing your track…</p><p className="text-xs text-game-muted">Choosing lanes, traffic and cones</p></div>}
      </div>
      <div className="race-controls flex w-full max-w-[400px] gap-3 md:hidden">
        {(["l", "r"] as const).map((k) => (
          <Button variant="ghost" key={k} disabled={phase !== "play"} aria-label={k === "l" ? "Steer left" : "Steer right"} onPointerDown={hold(k, true)} onPointerUp={hold(k, false)} onLostPointerCapture={hold(k, false)} onPointerCancel={hold(k, false)} onContextMenu={(e) => e.preventDefault()} className="h-16 flex-1 touch-none select-none rounded bg-game-foreground/10 text-2xl text-game-accent active:bg-game-accent active:text-game-accent-foreground">{k === "l" ? "◀" : "▶"}</Button>
        ))}
      </div>
    </main>
  );
}
