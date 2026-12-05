import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { W, H, ROAD_X, ROAD_W, CAR_W, CAR_H, PLAYER_Y, initial, step, score, type State } from "../game/racer";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({ meta: [{ title: "Turbo Lane — 2D Car Racing" }, { name: "description", content: "Dodge traffic in a fast 2D car racing game." }] }),
  component: Game,
});

function drawCar(c: CanvasRenderingContext2D, x: number, y: number, color: string, player = false) {
  c.fillStyle = "#111";
  for (const [dx, dy] of [[-4, 10], [CAR_W - 2, 10], [-4, CAR_H - 26], [CAR_W - 2, CAR_H - 26]] as const) c.fillRect(x + dx, y + dy, 6, 16);
  c.fillStyle = color; c.beginPath(); c.roundRect(x, y, CAR_W, CAR_H, 10); c.fill();
  c.fillStyle = "rgba(20,30,50,.85)";
  c.fillRect(x + 7, y + (player ? 16 : 46), CAR_W - 14, 14); c.fillRect(x + 7, y + (player ? 52 : 14), CAR_W - 14, 10);
  if (player) { c.fillStyle = "#fff"; c.fillRect(x + CAR_W / 2 - 3, y, 6, CAR_H); }
}

function Game() {
  const ref = useRef<HTMLCanvasElement>(null);
  const st = useRef<State>(initial());
  const keys = useRef({ l: false, r: false });
  const [phase, setPhase] = useState<"ready" | "play" | "paused" | "over">("ready");
  const [final, setFinal] = useState(0);
  const [best, setBest] = useState(0);

  useEffect(() => { setBest(Number(localStorage.getItem("racer-best") || 0)); }, []);

  function start() { if (phase === "play" || phase === "paused") return; restart(); }
  function restart() { st.current = initial(); keys.current = { l: false, r: false }; setPhase("play"); }
  function togglePause() {
    if (phase === "play") { keys.current = { l: false, r: false }; setPhase("paused"); }
    else if (phase === "paused") setPhase("play");
  }

  useEffect(() => {
    const set = (v: boolean) => (e: KeyboardEvent) => {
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
        }
      }
      const c = ref.current?.getContext("2d");
      if (c) {
        c.fillStyle = "#3a7d44"; c.fillRect(0, 0, W, H);
        for (let y = -80 + s.scroll; y < H; y += 80) { c.fillStyle = "#2f6b39"; c.fillRect(0, y, ROAD_X, 40); c.fillRect(ROAD_X + ROAD_W, y + 40, ROAD_X, 40); }
        c.fillStyle = "#3b3b40"; c.fillRect(ROAD_X, 0, ROAD_W, H);
        let n = 0;
        for (let y = -80 + s.scroll; y < H; y += 40, n++) { c.fillStyle = n % 2 ? "#d62828" : "#fff"; c.fillRect(ROAD_X - 8, y, 8, 40); c.fillRect(ROAD_X + ROAD_W, y, 8, 40); }
        c.fillStyle = "#f1f1e6";
        for (let i = 1; i < 3; i++) for (let y = -80 + s.scroll; y < H; y += 80) c.fillRect(ROAD_X + (ROAD_W / 3) * i - 3, y, 6, 44);
        s.enemies.forEach((e) => drawCar(c, e.x, e.y, e.color));
        drawCar(c, s.x, PLAYER_Y, "#ffb703", true);
        c.fillStyle = "rgba(0,0,0,.55)"; c.fillRect(0, 0, W, 40);
        c.fillStyle = "#fff"; c.font = "bold 16px monospace";
        c.fillText(`SCORE ${score(s)}`, 12, 26); c.fillText(`${Math.round(s.speed / 3)} km/h`, W - 110, 26);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  const hold = (k: "l" | "r", v: boolean) => () => { keys.current[k] = v; };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#14161c] p-4 font-mono text-white">
      <h1 className="text-3xl font-black tracking-widest text-[#ffb703]">TURBO LANE</h1>
      <div className="relative w-full max-w-[400px]">
        <canvas ref={ref} width={W} height={H} data-scene-ready className="w-full rounded-lg border-4 border-[#ffb703]" />
        {phase === "play" && (
          <button onClick={togglePause} aria-label="Pause" className="absolute left-1/2 top-1.5 -translate-x-1/2 rounded bg-white/15 px-3 py-1 text-sm font-bold">❚❚</button>
        )}
        {phase === "paused" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-lg bg-black/70 text-center">
            <p className="text-2xl font-bold">PAUSED</p>
            <p className="text-sm text-white/70">Score: {score(st.current)}</p>
            <button onClick={togglePause} className="w-40 rounded bg-[#ffb703] px-6 py-3 font-bold text-black">Resume</button>
            <button onClick={restart} className="w-40 rounded border-2 border-[#ffb703] px-6 py-3 font-bold text-[#ffb703]">Restart</button>
            <p className="text-xs text-white/60">Esc or P to resume</p>
          </div>
        )}
        {(phase === "ready" || phase === "over") && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-lg bg-black/70 text-center">
            <p className="text-2xl font-bold">{phase === "over" ? "CRASH!" : "Dodge the traffic"}</p>
            {phase === "over" && <p>Score: {final}</p>}
            <p className="text-sm text-white/70">Best: {best}</p>
            <button onClick={start} className="rounded bg-[#ffb703] px-6 py-3 font-bold text-black">{phase === "over" ? "Race again" : "Start race"}</button>
            <p className="text-xs text-white/60">← → or A / D to steer · Esc / P to pause</p>
          </div>
        )}
      </div>
      <div className="flex w-full max-w-[400px] gap-3 md:hidden">
        {(["l", "r"] as const).map((k) => (
          <button key={k} onPointerDown={hold(k, true)} onPointerUp={hold(k, false)} onPointerLeave={hold(k, false)} className="flex-1 touch-none select-none rounded bg-white/10 py-5 text-2xl">{k === "l" ? "◀" : "▶"}</button>
        ))}
      </div>
    </main>
  );
}
