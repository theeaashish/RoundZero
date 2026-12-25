import { ORPCError } from "@orpc/client";
import { z } from "zod";

import { STORAGE_CONFIG } from "@/config/storage";
import { assertInterviewQuotaAvailable } from "@/lib/billing/subscription";
import db from "@/lib/prisma";
import { FIELD_LIMITS } from "@/lib/zod-schemas/create-interview";
import type { Context } from "@/server/orpc";
import {
  experienceLevelSchema,
  INTERVIEW_STATUS,
  interviewTypeSchema,
} from "./schemas";

export const createInterviewInput = z.object({
  jobTitle: z
    .string()
    .trim()
    .min(FIELD_LIMITS.jobTitle.min, "Job title is required")
    .max(FIELD_LIMITS.jobTitle.max),
  resumeText: z
    .string()
    .min(FIELD_LIMITS.resumeText.min, "Resume text is required")
    .max(FIELD_LIMITS.resumeText.max),
  type: interviewTypeSchema,
  includeDSA: z.boolean(),
  experienceLevel: experienceLevelSchema,
  techStack: z.string().trim().max(FIELD_LIMITS.techStack.max).optional(),
  resumeKey: z.string().max(512).optional(),
  resumeFilename: z.string().max(255).optional(),
  resumeId: z.string().max(128).optional(),
  companyName: z.string().trim().max(FIELD_LIMITS.companyName.max).optional(),
  jobDescription: z
    .string()
    .trim()
    .max(FIELD_LIMITS.jobDescription.max)
    .optional(),
});

export async function createInterview({
  input,
  context,
}: {
  input: z.infer<typeof createInterviewInput>;
  context: Context;
}) {
  const { user } = context;

  if (!user) {
    throw new ORPCError("UNAUTHORIZED");
  }

  await assertInterviewQuotaAvailable(user.id);

  const {
    jobTitle,
    resumeText,
    type,
    includeDSA,
    techStack,
    experienceLevel,
    resumeKey,
    resumeFilename,
    companyName,
    jobDescription,
  } = input;

  let resumeId: string | undefined;

  // Create resume record if file was uploaded
  if (resumeKey && resumeFilename) {
    if (!resumeKey.startsWith(`resumes/${user.id}/`)) {
      throw new ORPCError("BAD_REQUEST", {
        message: "Invalid resume upload key",
      });
    }

    const createdResume = await db.resume.create({
      data: {
        userId: user.id,
        title: resumeFilename,
        content: resumeText,
        fileUrl: STORAGE_CONFIG.getPublicUrl(resumeKey),
      },
    });
    resumeId = createdResume.id;
  } else if (input.resumeId) {
    // Use existing resume - validate ownership
    const existingResume = await db.resume.findFirst({
      where: { id: input.resumeId, userId: user.id },
    });

    if (!existingResume) {
      throw new ORPCError("BAD_REQUEST", {
        message: "Invalid resume ID or access denied",
      });
    }

    resumeId = input.resumeId;
  }

  const interview = await db.interview.create({
    data: {
      userId: user.id,
      jobTitle,
      resumeText,
      type,
      techStack,
      experienceLevel,
      includeDSA,
      companyName: companyName || undefined,
      jobDescription: jobDescription || undefined,
      status: INTERVIEW_STATUS.SETUP,
      resumeId,
    },
    select: {
      id: true,
    },
  });

  return { interviewId: interview.id };
}
