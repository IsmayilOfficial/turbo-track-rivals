import { Button } from "./ui/button";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Sparkles } from "lucide-react";
import { useState } from "react";
import { getDrivingTips } from "../lib/coach.functions";
import { DIFFICULTIES, TRACKS, type Difficulty, type TrackId } from "../game/racer";

type Props = { track: TrackId; difficulty: Difficulty; score: number; trackBest: number; onBack: () => void };

export function RunCoach(p: Props) {
  const [track, setTrack] = useState<TrackId>(p.track);
  const [difficulty, setDifficulty] = useState<Difficulty>(p.difficulty);
  const [score, setScore] = useState(String(p.score));
  const [notes, setNotes] = useState("");
  const ask = useServerFn(getDrivingTips);
  const m = useMutation({ mutationFn: ask });
  const field = "w-full rounded bg-game-foreground/10 px-2 py-1.5 text-sm";
  const n = Math.max(0, Math.floor(Number(score) || 0));

  return (
    <div className="absolute inset-0 flex flex-col gap-3 overflow-y-auto rounded-lg bg-game-background/95 p-5 text-left">
      <p className="flex items-center gap-2 text-xl font-bold"><Sparkles className="size-5 text-game-accent" />AI Coach</p>
      <p className="text-xs text-game-muted">Share your run and get tips for the next one.</p>
      <form
        className="flex flex-col gap-2"
        onSubmit={(e) => { e.preventDefault(); m.mutate({ data: { track, difficulty, score: n, trackBest: p.trackBest, notes: notes.trim() } }); }}
      >
        <label className="text-xs font-bold">Track
          <select className={field} value={track} onChange={(e) => setTrack(e.target.value as TrackId)}>
            {(Object.keys(TRACKS) as TrackId[]).map((id) => <option key={id} value={id}>{TRACKS[id].name}</option>)}
          </select>
        </label>
        <label className="text-xs font-bold">Difficulty
          <select className={field} value={difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty)}>
            {(Object.keys(DIFFICULTIES) as Difficulty[]).map((id) => <option key={id} value={id}>{DIFFICULTIES[id].label}</option>)}
          </select>
        </label>
        <label className="text-xs font-bold">Score
          <input className={field} type="number" min={0} value={score} onChange={(e) => setScore(e.target.value)} />
        </label>
        <label className="text-xs font-bold">What happened? (optional)
          <textarea className={field} rows={2} maxLength={500} value={notes} placeholder="e.g. crashed switching lanes late" onChange={(e) => setNotes(e.target.value)} />
        </label>
        <Button variant="ghost" disabled={m.isPending} className="flex items-center justify-center gap-2 rounded bg-game-accent px-4 py-2.5 font-bold text-game-accent-foreground disabled:opacity-60">
          <Sparkles className="size-4" />{m.isPending ? "Coach is thinking…" : "Get driving tips"}
        </Button>
      </form>
      {m.data?.tips && <div role="region" aria-label="Driving tips" className="whitespace-pre-line rounded bg-game-foreground/10 p-3 text-sm">{m.data.tips}</div>}
      {(m.data?.error || m.isError) && <p role="alert" className="text-sm text-destructive">{m.data?.error ?? "Something went wrong. Please try again."}</p>}
      <Button variant="ghost" onClick={p.onBack} className="mt-auto flex items-center justify-center gap-2 rounded border-2 border-game-accent px-4 py-2 text-sm font-bold text-game-accent"><ArrowLeft className="size-4" />Back</Button>
    </div>
  );
}
