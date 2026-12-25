import { Code2, Network, Users } from "lucide-react";
import type { ComponentType } from "react";
import type { z } from "zod";
import type { createInterviewSchema } from "@/lib/zod-schemas/create-interview";

export type CreateInterviewInput = z.input<typeof createInterviewSchema>;
export type InterviewFormatValue = NonNullable<CreateInterviewInput["type"]>;
export type ExperienceLevelValue = NonNullable<
  CreateInterviewInput["experienceLevel"]
>;

export interface InterviewFormatOption {
  value: InterviewFormatValue;
  title: string;
  summary: string;
  loopLabel: string;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
}

export const INTERVIEW_FORMATS: readonly InterviewFormatOption[] = [
  {
    value: "TECHNICAL",
    title: "Technical",
    summary: "Systems & live follow-ups",
    loopLabel: "Technical loop",
    icon: Code2,
  },
  {
    value: "SYSTEM_DESIGN",
    title: "System design",
    summary: "Architecture & trade-offs",
    loopLabel: "Design loop",
    icon: Network,
  },
  {
    value: "BEHAVIORAL",
    title: "Behavioral",
    summary: "Leadership & STAR stories",
    loopLabel: "Behavioral loop",
    icon: Users,
  },
];

export interface ExperienceLevelOption {
  value: ExperienceLevelValue;
  label: string;
  years: string;
}

export const EXPERIENCE_LEVELS: readonly ExperienceLevelOption[] = [
  { value: "junior", label: "Junior", years: "0–2 yrs" },
  { value: "mid", label: "Mid", years: "2–5 yrs" },
  { value: "senior", label: "Senior", years: "5+ yrs" },
];

export const ROLE_SUGGESTIONS: readonly string[] = [
  "Senior Backend Engineer",
  "Frontend Engineer",
  "Full-Stack Engineer",
  "Platform Engineer",
];

export function mapTypeQueryParam(
  param: string | null,
): InterviewFormatValue | null {
  switch (param?.toLowerCase()) {
    case "technical":
    case "coding":
      return "TECHNICAL";
    case "system":
    case "system-design":
    case "system_design":
      return "SYSTEM_DESIGN";
    case "behavioral":
      return "BEHAVIORAL";
    default:
      return null;
  }
}

export function getFormatMeta(
  value: InterviewFormatValue | undefined,
): InterviewFormatOption {
  return (
    INTERVIEW_FORMATS.find((item) => item.value === value) ??
    INTERVIEW_FORMATS[0]
  );
}

export function getExperienceMeta(
  value: ExperienceLevelValue | undefined,
): ExperienceLevelOption {
  return (
    EXPERIENCE_LEVELS.find((item) => item.value === value) ??
    EXPERIENCE_LEVELS[1]
  );
}

function formatStackHint(raw: string): string {
  const known: Record<string, string> = {
    nextjs: "Next.js",
    "next.js": "Next.js",
    nodejs: "Node.js",
    "node.js": "Node.js",
    reactjs: "React",
    typescript: "TypeScript",
    javascript: "JavaScript",
    postgres: "Postgres",
    postgresql: "PostgreSQL",
    mongodb: "MongoDB",
    graphql: "GraphQL",
    redis: "Redis",
    docker: "Docker",
    kubernetes: "Kubernetes",
    aws: "AWS",
    gcp: "GCP",
    bullmq: "BullMQ",
    express: "Express",
    prisma: "Prisma",
    python: "Python",
    golang: "Go",
  };
  return known[raw.toLowerCase()] ?? raw;
}

export function buildSamplePrompt({
  type,
  includeDSA,
  jobTitle,
  techStack,
  experienceLevel,
  companyName,
}: {
  type: InterviewFormatValue | undefined;
  includeDSA: boolean;
  jobTitle: string;
  techStack: string;
  experienceLevel: ExperienceLevelValue | undefined;
  companyName: string;
}): string {
  const role = jobTitle.trim() || "this role";
  const company = companyName.trim();
  const stack = techStack.trim();
  const atCompany = company ? ` at ${company}` : "";
  const rawFirstStack = stack
    .split(",")
    .map((s) => s.trim())
    .find(Boolean);
  const firstStack = rawFirstStack ? formatStackHint(rawFirstStack) : undefined;

  if (type === "SYSTEM_DESIGN") {
    return company
      ? `Design the core write path for ${company} assuming a 10× traffic spike — where does your first bottleneck appear?`
      : experienceLevel === "senior"
        ? `Walk me through scaling a multi-region service for a ${role} loop. What trade-offs would you defend first?`
        : `Design a rate limiter for an API serving 50k requests/sec. How would you handle hot keys and failover?`;
  }

  if (type === "BEHAVIORAL") {
    return company
      ? `Tell me about a high-stakes disagreement you resolved that reflects how you would operate as a ${role}${atCompany}.`
      : experienceLevel === "senior"
        ? `Tell me about a project whose scope shifted late. How did you align stakeholders and still ship cleanly?`
        : `Walk me through a tricky bug or deadline you navigated recently, and what you would change next time.`;
  }

  if (includeDSA) {
    return firstStack
      ? `Let's start with a ${firstStack} debugging scenario, then move into an algorithmic problem on streaming intervals.`
      : `Let's start with your recent production work for ${role}${atCompany}, then tackle a live algorithmic exercise.`;
  }

  if (firstStack) {
    return `You listed ${firstStack} on your profile. How did you debug latency or reliability issues with it${atCompany}?`;
  }

  return `Walk me through the hardest technical decision you made recently that translates directly to ${role}${atCompany}.`;
}
