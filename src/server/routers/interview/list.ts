import { ORPCError } from "@orpc/client";
import type { Prisma } from "@prisma/client";
import { z } from "zod";

import db from "@/lib/prisma";
import type { Context } from "@/server/orpc";
import { interviewStatusSchema } from "./schemas";

export const listInterviewsInput = z.object({
  limit: z.number().int().min(1).max(50).default(10),
  offset: z.number().int().min(0).default(0),
  status: interviewStatusSchema.optional(),
  search: z.string().trim().max(200).optional(),
  sort: z.enum(["latest", "score"]).default("latest"),
});

const selection = {
  id: true,
  jobTitle: true,
  type: true,
  status: true,
  startedAt: true,
  endedAt: true,
  durationSec: true,
  report: { select: { overallScore: true } },
} satisfies Prisma.InterviewSelect;

const latestFirst: Prisma.InterviewOrderByWithRelationInput[] = [
  { startedAt: "desc" },
  { id: "desc" },
];

export async function listInterviews({
  input,
  context,
}: {
  input: z.infer<typeof listInterviewsInput>;
  context: Context;
}) {
  const { user } = context;
  if (!user) {
    throw new ORPCError("UNAUTHORIZED");
  }

  const { limit, offset, status, search, sort } = input;
  const where: Prisma.InterviewWhereInput = {
    userId: user.id,
    status,
    jobTitle: search ? { contains: search, mode: "insensitive" } : undefined,
  };

  const [interviews, total] =
    sort === "score"
      ? await db.$transaction(
          async (tx) => {
            const withScore = { ...where, report: { isNot: null } };
            const [scoredCount, totalCount] = await Promise.all([
              tx.interview.count({ where: withScore }),
              tx.interview.count({ where }),
            ]);

            // Page across scored interviews first, then unscored interviews.
            const scoredTake = Math.max(
              0,
              Math.min(limit, scoredCount - offset),
            );
            const [scored, unscored] = await Promise.all([
              scoredTake > 0
                ? tx.interview.findMany({
                    where: withScore,
                    select: selection,
                    orderBy: [
                      { report: { overallScore: "desc" } },
                      ...latestFirst,
                    ],
                    take: scoredTake,
                    skip: offset,
                  })
                : [],
              scoredTake < limit
                ? tx.interview.findMany({
                    where: { ...where, report: { is: null } },
                    select: selection,
                    orderBy: latestFirst,
                    take: limit - scoredTake,
                    skip: Math.max(0, offset - scoredCount),
                  })
                : [],
            ]);

            return [[...scored, ...unscored], totalCount] as const;
          },
          { isolationLevel: "RepeatableRead" },
        )
      : await Promise.all([
          db.interview.findMany({
            where,
            orderBy: latestFirst,
            take: limit,
            skip: offset,
            select: selection,
          }),
          db.interview.count({ where }),
        ]);

  return {
    interviews: interviews.map(({ report, ...interview }) => ({
      ...interview,
      score: report?.overallScore ?? null,
    })),
    total,
  };
}
