import { Button } from "./ui/button";
import { ArrowLeft, Play, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  DEFAULT_LAYOUT, LAYOUT_LENGTH, LAYOUT_ROWS, MAX_LANES, MIN_LANES, TRACKS, TRAFFIC_PATTERNS,
  type CustomLayout, type TrackId, type TrafficPattern,
} from "../game/racer";

type Props = { initial: CustomLayout; onSave: (l: CustomLayout) => void; onCancel: () => void };
const ROW = LAYOUT_LENGTH / LAYOUT_ROWS;
const chip = (on: boolean) => `rounded border-2 px-2 py-1.5 text-xs font-bold ${on ? "border-game-accent bg-game-accent text-game-accent-foreground" : "border-game-foreground/15 bg-game-foreground/5"}`;

export function TrackEditor({ initial, onSave, onCancel }: Props) {
  const [l, setL] = useState<CustomLayout>(initial);
  const set = (p: Partial<CustomLayout>) => setL((o) => ({ ...o, ...p }));
  const has = (lane: number, row: number) => l.obstacles.some((o) => o.lane === lane && o.at === row * ROW);
  const toggle = (lane: number, row: number) =>
    set({ obstacles: has(lane, row) ? l.obstacles.filter((o) => !(o.lane === lane && o.at === row * ROW)) : [...l.obstacles, { lane, at: row * ROW }] });
  const setLanes = (lanes: number) => set({ lanes, obstacles: l.obstacles.filter((o) => o.lane < lanes) });
  const blockedRow = Array.from({ length: LAYOUT_ROWS }, (_, r) => Array.from({ length: l.lanes }, (_, i) => has(i, r)).every(Boolean));
  const bad = blockedRow.some(Boolean);
  const rows = Array.from({ length: LAYOUT_ROWS }, (_, i) => LAYOUT_ROWS - 1 - i);

  return (
    <div className="absolute inset-0 overflow-y-auto rounded-lg bg-game-background/95 p-4">
      <div className="flex flex-col gap-3">
        <div className="text-center">
          <p className="text-xs font-bold tracking-normal text-game-accent">TRACK EDITOR</p>
          <h2 className="text-xl font-bold">Design your road</h2>
        </div>
        <label className="text-xs font-bold">Track name
          <input value={l.name} maxLength={24} onChange={(e) => set({ name: e.target.value })} className="mt-1 w-full rounded bg-game-foreground/10 px-2 py-1.5 text-sm" />
        </label>
        <fieldset>
          <legend className="mb-1 text-xs font-bold">Scenery</legend>
          <div className="grid grid-cols-3 gap-1.5">
            {(Object.keys(TRACKS) as TrackId[]).map((id) => <Button variant="ghost" key={id} type="button" aria-pressed={l.theme === id} onClick={() => set({ theme: id })} className={chip(l.theme === id)}>{TRACKS[id].name}</Button>)}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-1 text-xs font-bold">Lanes</legend>
          <div className="grid grid-cols-4 gap-1.5">
            {Array.from({ length: MAX_LANES - MIN_LANES + 1 }, (_, i) => i + MIN_LANES).map((n) => <Button variant="ghost" key={n} type="button" aria-pressed={l.lanes === n} onClick={() => setLanes(n)} className={chip(l.lanes === n)}>{n}</Button>)}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-1 text-xs font-bold">Traffic pattern</legend>
          <div className="grid grid-cols-3 gap-1.5">
            {(Object.keys(TRAFFIC_PATTERNS) as TrafficPattern[]).map((id) => <Button variant="ghost" key={id} type="button" aria-pressed={l.pattern === id} onClick={() => set({ pattern: id })} className={chip(l.pattern === id)}>{TRAFFIC_PATTERNS[id].name}</Button>)}
          </div>
          <p className="mt-1 text-center text-[11px] text-game-muted">{TRAFFIC_PATTERNS[l.pattern].description}</p>
        </fieldset>
        <label className="text-xs font-bold">Traffic amount: {Math.round(l.density * 100)}%
          <input type="range" min={0.5} max={2} step={0.1} value={l.density} onChange={(e) => set({ density: Number(e.target.value) })} className="w-full accent-game-accent" />
        </label>
        <label className="text-xs font-bold">Traffic speed: {Math.round(l.trafficSpeed * 100)}%
          <input type="range" min={0.3} max={0.9} step={0.05} value={l.trafficSpeed} onChange={(e) => set({ trafficSpeed: Number(e.target.value) })} className="w-full accent-game-accent" />
        </label>
        <div>
          <div className="mb-1 flex items-center justify-between text-xs font-bold">
            <span>Obstacles ({l.obstacles.length}) — tap to place cones</span>
            <Button variant="ghost" type="button" onClick={() => set({ obstacles: [] })} className="flex items-center gap-1 text-game-muted"><Trash2 className="size-3" />Clear</Button>
          </div>
          <div role="grid" aria-label="Obstacle layout" className="grid gap-1 rounded p-1.5" style={{ backgroundColor: TRACKS[l.theme].road, gridTemplateColumns: `repeat(${l.lanes}, minmax(0, 1fr))` }}>
            {rows.map((r) => Array.from({ length: l.lanes }, (_, lane) => (
              <Button variant="ghost" key={`${r}-${lane}`} type="button" aria-pressed={has(lane, r)} aria-label={`Lane ${lane + 1}, ${r * ROW} m`} onClick={() => toggle(lane, r)}
                className={`h-6 rounded text-xs ${has(lane, r) ? "bg-game-cone" : "bg-game-foreground/10"} ${blockedRow[r] ? "ring-2 ring-destructive" : ""}`}>{has(lane, r) ? "▲" : ""}</Button>
            )))}
          </div>
          <p className="mt-1 text-center text-[11px] text-game-muted">Bottom row is the start · layout repeats every {LAYOUT_LENGTH} points</p>
          {bad && <p role="alert" className="text-center text-xs text-destructive">Leave at least one open lane in every row.</p>}
        </div>
        <Button variant="ghost" type="button" disabled={bad} onClick={() => onSave({ ...l, name: l.name.trim() || DEFAULT_LAYOUT.name })} className="flex items-center justify-center gap-2 rounded bg-game-accent px-4 py-3 font-bold text-game-accent-foreground disabled:opacity-50"><Play className="size-4" />Save &amp; play</Button>
        <Button variant="ghost" type="button" onClick={onCancel} className="flex items-center justify-center gap-2 rounded border-2 border-game-accent px-4 py-2 text-sm font-bold text-game-accent"><ArrowLeft className="size-4" />Back</Button>
      </div>
    </div>
  );
}
