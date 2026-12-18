import { z } from "zod";
import type { CustomLayout } from "./racer";

export const generatedTrackSchema = z.object({
  name: z.string().trim().min(1).max(24),
  theme: z.enum(["city", "desert", "snow"]),
  lanes: z.number().int().min(2).max(5),
  density: z.number().min(0.5).max(2),
  trafficSpeed: z.number().min(0.3).max(0.9),
  pattern: z.enum(["random", "alternating", "waves"]),
  obstacles: z.array(z.object({
    lane: z.number().int().min(0).max(4),
    at: z.union([z.literal(50), z.literal(100), z.literal(150), z.literal(200), z.literal(250), z.literal(300), z.literal(350), z.literal(400), z.literal(450)]),
  })).min(1).max(18),
});

/** Treat model output as untrusted; preserve an open lane and editor-compatible rows. */
export function validateGeneratedTrack(input: unknown): CustomLayout {
  const layout = generatedTrackSchema.parse(input);
  const obstacles: CustomLayout["obstacles"] = [];
  for (const cone of layout.obstacles) {
    if (cone.lane >= layout.lanes) continue;
    if (obstacles.some((o) => o.lane === cone.lane && o.at === cone.at)) continue;
    if (obstacles.filter((o) => o.at === cone.at).length >= layout.lanes - 1) continue;
    obstacles.push(cone);
  }
  if (!obstacles.length) throw new Error("Track needs valid cones");
  return { ...layout, obstacles: obstacles.sort((a, b) => a.at - b.at) };
}
