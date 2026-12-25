import { createClient } from "@deepgram/sdk";
import { ORPCError } from "@orpc/client";
import { z } from "zod";

import { env } from "@/config/env";
import type { Context } from "@/server/orpc";
import { FILE_LIMITS } from "../interview/schemas";

const MAX_AUDIO_BASE64_LENGTH =
  Math.ceil((FILE_LIMITS.MAX_AUDIO_SIZE_BYTES * 4) / 3) + 1024;

export const transcribeInput = z.object({
  audio: z
    .string()
    .min(1)
    .max(MAX_AUDIO_BASE64_LENGTH, "Audio payload exceeds maximum size")
    .describe("Base64 encoded audio"),
  mimetype: z
    .enum([
      "audio/wav",
      "audio/mpeg",
      "audio/mp3",
      "audio/webm",
      "audio/ogg",
      "audio/mp4",
      "audio/m4a",
      "audio/flac",
    ])
    .default("audio/wav"),
  model: z.enum(["nova-2"]).default("nova-2"),
});

export async function transcribe({
  input,
  context,
}: {
  input: z.infer<typeof transcribeInput>;
  context: Context;
}) {
  const { user } = context;
  if (!user) throw new ORPCError("UNAUTHORIZED");

  try {
    const deepgram = createClient(env.DEEPGRAM_API_KEY);

    const audioBuffer = Buffer.from(input.audio, "base64");

    const { result, error } = await deepgram.listen.prerecorded.transcribeFile(
      audioBuffer,
      {
        mimetype: input.mimetype,
        model: input.model,
        smart_format: true,
        detect_language: false,
        language: "en-US",
      },
    );

    if (error) {
      console.error("[STT Transcribe] Deepgram error:", error);
      throw new Error(`Deepgram transcription failed: ${error.message}`);
    }

    const transcript =
      result?.results?.channels[0]?.alternatives[0]?.transcript || "";
    return { transcript };
  } catch (error: unknown) {
    console.error("[STT Transcribe] Error:", error);
    throw new ORPCError("INTERNAL_SERVER_ERROR", {
      message: "Failed to transcribe audio",
    });
  }
}
