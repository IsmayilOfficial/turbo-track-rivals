import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const generateAITrack = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ difficulty: z.enum(["easy", "normal", "hard"]) }).parse(input))
  .handler(async ({ data }) => {
    const { generateTrack } = await import("./track-generator.server");
    return generateTrack(data.difficulty);
  });
