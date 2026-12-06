import { GatewayError, PaymentRequiredError, RateLimitError, streamResponse } from "@lovable.dev/ai-gateway";

const TRACK_INFO = {
  city: "City Night: dark asphalt, neon roadside, normal grip",
  desert: "Desert Sunset: warm sandy road, long sightlines",
  snow: "Snow Alpine: icy-looking road, pale markings that can be harder to read",
} as const;
const DIFF_INFO = {
  easy: "Easy: slower start speed, sparse traffic",
  normal: "Normal: balanced speed and traffic",
  hard: "Hard: fast start, dense traffic, quick speed ramp",
} as const;

export type CoachInput = { track: keyof typeof TRACK_INFO; difficulty: keyof typeof DIFF_INFO; score: number; trackBest: number; notes: string };
export type CoachResult = { tips: string; error?: never } | { tips?: never; error: string };

export async function coachRun(run: CoachInput): Promise<CoachResult> {
  const prompt = [
    `Game: Turbo Lane, a top-down 2D lane-dodging racer. The player steers left/right only; speed rises over time; one collision ends the run. Score grows with distance survived.`,
    `Track: ${TRACK_INFO[run.track]}`,
    `Difficulty: ${DIFF_INFO[run.difficulty]}`,
    `This run's score: ${run.score}. Player's previous best on this setup: ${run.trackBest}.`,
    run.notes ? `Player's notes about the run: ${run.notes}` : "No notes from the player.",
  ].join("\n");
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions:
        "You are an upbeat racing coach. Give 3-4 short, specific, actionable tips (one line each, as a '- ' bullet list) to beat the score next run, tailored to the track, difficulty, score versus best, and notes. Start with one sentence of encouragement. Plain text, no headings, under 120 words.",
      input: prompt,
    });
    let text = "";
    for await (const ev of stream) {
      if (ev.type === "response.output_text.delta") text += ev.delta;
    }
    return text.trim() ? { tips: text.trim() } : { error: "The coach had nothing to say this time. Try again." };
  } catch (e) {
    console.error("coach error", e);
    if (e instanceof RateLimitError) return { error: "The coach is busy right now. Please wait a moment and try again." };
    if (e instanceof PaymentRequiredError) return { error: "AI coaching is unavailable right now (credits needed)." };
    if (e instanceof GatewayError) return { error: "The coach couldn't respond. Please try again." };
    throw e;
  }
}
