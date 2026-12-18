import { GatewayError, PaymentRequiredError, RateLimitError, streamResponse } from "@lovable.dev/ai-gateway";
import { generatedTrackSchema, validateGeneratedTrack } from "../game/generated-track";
import { z } from "zod";
import type { CustomLayout, Difficulty } from "../game/racer";

type Result = { layout: CustomLayout; error?: never } | { layout?: never; error: string };
export async function generateTrack(difficulty: Difficulty): Promise<Result> {
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions: "Design a varied random track for Turbo Lane, a top-down endless traffic-dodging racer. Give it an original short name. Choose 2-5 lanes, scenery, traffic density, relative traffic speed, and a traffic pattern. Include 5-12 cones on several rows between 50 and 450 points, with lane indexes below the chosen lane count. Never block every lane on a row. Prefer one cone per row and gradual lane changes so the course is playable. No cone at the start. Balance traffic for the requested difficulty. Return only the requested JSON layout.",
      input: `Create a fresh surprise track for ${difficulty} difficulty. Variation seed: ${crypto.randomUUID()}.`,
      text: { format: { type: "json_schema", name: "race_track", strict: true, schema: z.toJSONSchema(generatedTrackSchema) } },
    });
    let text = "";
    let refused = false;
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") text += event.delta;
      if (event.type === "response.refusal.delta") refused = true;
    }
    if (refused) return { error: "The AI couldn't create this track. Your current track is unchanged." };
    return { layout: validateGeneratedTrack(JSON.parse(text)) };
  } catch (error) {
    if (error instanceof GatewayError) console.error("Track generation failed", error.code, error.ids);
    if (error instanceof PaymentRequiredError) return { error: "AI generation needs workspace credits. Your current track is unchanged." };
    if (error instanceof RateLimitError) return { error: "AI generation is busy. Wait a moment before trying again." };
    return { error: "The AI couldn't create a playable track. Your current track is unchanged. You can try again." };
  }
}
