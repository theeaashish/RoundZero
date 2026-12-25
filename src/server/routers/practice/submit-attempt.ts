import { ORPCError } from "@orpc/client";
import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { architectureEvaluationSchema } from "@/lib/architecture-evaluation";
import { architectureCanvasSchema } from "@/lib/architecture-types";
import { assertFeatureAccess } from "@/lib/billing/subscription";
import db from "@/lib/prisma";
import type { Context } from "@/server/orpc";

export const submitAttemptInput = z.object({
  problemId: z.string().trim().min(1).max(128),
  architectureJson: architectureCanvasSchema,
  aiFeedback: architectureEvaluationSchema.optional(),
  score: z.number().finite().min(0).max(100).optional(),
});

export async function submitAttempt({
  input,
  context,
}: {
  input: z.infer<typeof submitAttemptInput>;
  context: Context;
}) {
  const { user } = context;
  if (!user) throw new ORPCError("UNAUTHORIZED");
  await assertFeatureAccess(user.id, "canAccessSystemDesign");

  try {
    const architectureJson =
      input.architectureJson as unknown as Prisma.InputJsonValue;

    const existing = await db.systemDesignAttempt.findFirst({
      where: { problemId: input.problemId, userId: user.id },
      orderBy: { createdAt: "desc" },
    });

    if (existing) {
      return await db.systemDesignAttempt.update({
        where: { id: existing.id },
        data: {
          architectureJson: architectureJson ?? existing.architectureJson,
          ...(input.aiFeedback !== undefined
            ? { aiFeedback: input.aiFeedback }
            : {}),
          score: input.score ?? existing.score,
        },
      });
    }

    return await db.systemDesignAttempt.create({
      data: {
        problemId: input.problemId,
        userId: user.id,
        architectureJson,
        aiFeedback: input.aiFeedback,
        score: input.score,
      },
    });
  } catch (error) {
    console.error("Failed to save attempt:", error);
    throw new ORPCError("INTERNAL_SERVER_ERROR", {
      message: "Failed to save your progress. Please try again.",
    });
  }
}
