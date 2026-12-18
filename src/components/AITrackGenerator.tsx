import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { LoaderCircle, Sparkles } from "lucide-react";
import { Button } from "./ui/button";
import { generateAITrack } from "../lib/track-generator.functions";
import type { CustomLayout, Difficulty } from "../game/racer";

export function AITrackGenerator({ difficulty, onPlay, onBusy }: {
  difficulty: Difficulty; onPlay: (track: CustomLayout) => void; onBusy: (busy: boolean) => void;
}) {
  const generate = useServerFn(generateAITrack);
  const mutation = useMutation({
    mutationFn: generate,
    retry: false,
    onMutate: () => onBusy(true),
    onSuccess: (result) => { if (result.layout) onPlay(result.layout); },
    onSettled: () => onBusy(false),
  });
  return (
    <div className="flex flex-col gap-1">
      <Button variant="outline" disabled={mutation.isPending} onClick={() => mutation.mutate({ data: { difficulty } })}
        className="h-11 w-full border-game-accent bg-game-background text-game-accent hover:bg-game-accent/10 hover:text-game-accent">
        {mutation.isPending ? <LoaderCircle className="motion-safe:animate-spin" /> : <Sparkles />}
        {mutation.isPending ? "Designing your track…" : "Generate AI track & play"}
      </Button>
      {mutation.isPending && <p role="status" className="text-center text-xs text-game-muted">Choosing lanes, traffic and cones…</p>}
      {(mutation.data?.error || mutation.isError) && <p role="alert" className="text-xs text-destructive">{mutation.data?.error ?? "Generation failed. Your current track is unchanged."}</p>}
    </div>
  );
}
