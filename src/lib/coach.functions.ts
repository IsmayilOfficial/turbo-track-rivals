import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const RunSchema = z.object({
  track: z.enum(["city", "desert", "snow"]),
  difficulty: z.enum(["easy", "normal", "hard"]),
  score: z.number().int().min(0).max(10_000_000),
  trackBest: z.number().int().min(0).max(10_000_000),
  notes: z.string().max(500),
});

export const getDrivingTips = createServerFn({ method: "POST" })
  .inputValidator((d) => RunSchema.parse(d))
  .handler(async ({ data }) => {
    const { coachRun } = await import("./coach.server");
    return coachRun(data);
  });
