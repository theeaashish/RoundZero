import { ArrowLeft, ArrowUpRight, Check, Minus, Share2 } from "lucide-react";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ShareDrawer } from "@/components/share-drawer";
import { serverClient } from "@/lib/orpc-server";
import { cn } from "@/lib/utils";
import {
  evaluationRubricSchema,
  storedSystemDesignSpecSchema,
} from "@/lib/validations/practice";
import { os_context } from "@/server/orpc";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  try {
    const problem = await serverClient.practice.getProblem({ id });
    return {
      title: `${problem.title} | RoundZero`,
      description: problem.description,
    };
  } catch {
    return {
      title: "Prompt not found | RoundZero",
    };
  }
}

const COMPLEXITY_META = {
  EASY: {
    label: "Easy",
    dot: "bg-emerald-500",
    text: "text-foreground/85",
  },
  MEDIUM: {
    label: "Medium",
    dot: "bg-amber-500",
    text: "text-foreground/85",
  },
  HARD: {
    label: "Hard",
    dot: "bg-rose-500",
    text: "text-foreground/85",
  },
} as const;

function labelize(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default async function ProblemDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const context = await os_context({ headers: await headers() });

  if (!context.user) {
    redirect("/sign-in?error=session");
  }

  const { id } = await params;
  let problem: Awaited<ReturnType<typeof serverClient.practice.getProblem>>;

  try {
    problem = await serverClient.practice.getProblem({ id });
  } catch {
    notFound();
  }

  const complexity =
    COMPLEXITY_META[problem.complexity as keyof typeof COMPLEXITY_META] ??
    COMPLEXITY_META.MEDIUM;
  const spec = storedSystemDesignSpecSchema.safeParse(problem.specJson);
  const rubric = evaluationRubricSchema.safeParse(problem.evaluationJson);
  const totalSpecs =
    problem.functionalReqs.length + problem.nonFunctionalReqs.length;

  const scaleMetrics = spec.success
    ? [
        {
          label: "Daily active users",
          value: spec.data.scaleProfile.dailyActiveUsers,
        },
        {
          label: "Peak RPS",
          value: spec.data.scaleProfile.peakRequestsPerSecond,
        },
        { label: "Read / write", value: spec.data.scaleProfile.readWriteRatio },
        { label: "Latency SLO", value: spec.data.scaleProfile.latencySlo },
        {
          label: "Availability",
          value: spec.data.scaleProfile.availabilitySlo,
        },
        {
          label: "Consistency",
          value: labelize(spec.data.scaleProfile.consistencyModel),
        },
        { label: "Retention", value: spec.data.scaleProfile.dataRetention },
        { label: "Budget", value: labelize(spec.data.scaleProfile.budget) },
        { label: "Growth", value: spec.data.scaleProfile.growthExpectation },
      ]
    : [];

  return (
    <div className="mx-auto w-full max-w-[1160px] px-5 py-6 sm:px-8 sm:py-8">
      {/* Quiet inline navigation — no duplicate sticky header */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <Link
          href="/dashboard/practice/design"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" strokeWidth={1.75} />
          System design
        </Link>

        <ShareDrawer
          config={{
            title: problem.title,
            slug: problem.id,
            type: "system-design",
          }}
        >
          <button
            type="button"
            className="btn-tactile-outline button-press-motion inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] px-3 text-[12.5px] font-medium"
          >
            <Share2 className="size-3.5" strokeWidth={1.7} />
            Share
          </button>
        </ShareDrawer>
      </div>

      {/* Main 2-column brief + sticky launch rail */}
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_288px] lg:gap-12">
        {/* Left: Editorial RFC specification */}
        <article className="min-w-0 space-y-10">
          {/* Header block */}
          <header className="space-y-4">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px]">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 font-medium",
                  complexity.text,
                )}
              >
                <span className={cn("size-1.5 rounded-full", complexity.dot)} />
                {complexity.label}
              </span>
              <span aria-hidden="true" className="text-muted-foreground/40">
                ·
              </span>
              <span className="text-muted-foreground">
                {labelize(problem.domain)}
              </span>
              <span aria-hidden="true" className="text-muted-foreground/40">
                ·
              </span>
              <span className="text-muted-foreground">
                {labelize(problem.interviewRole)}
              </span>
              <span aria-hidden="true" className="text-muted-foreground/40">
                ·
              </span>
              <span className="tabular-nums text-muted-foreground">
                {problem.estimatedDurationMinutes} min
              </span>
            </div>

            <h1 className="min-w-0 text-balance break-words [overflow-wrap:anywhere] text-[26px] font-medium leading-[1.14] tracking-[-0.03em] text-foreground sm:text-[32px]">
              {problem.title}
            </h1>

            <p className="max-w-[68ch] min-w-0 break-words [overflow-wrap:anywhere] text-[15px] leading-[1.6] text-muted-foreground">
              {problem.description}
            </p>

            {problem.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {problem.tags.map((tag: string) => (
                  <span
                    key={tag}
                    className="rounded-md bg-[#f4f4f2] px-2 py-0.5 text-[12px] font-medium text-foreground/75 dark:bg-[#1a1a1a] dark:text-neutral-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </header>

          {/* Context & scenario inside one borderless matte well */}
          {spec.success && (
            <section
              aria-label="Prompt context"
              className="grid gap-6 rounded-[16px] bg-[#f7f7f5] p-6 md:grid-cols-2 md:gap-8 dark:bg-[#141414]"
            >
              <div className="min-w-0 space-y-1.5">
                <h2 className="text-[13px] font-medium text-foreground">
                  Company context
                </h2>
                <p className="break-words [overflow-wrap:anywhere] text-[13.5px] leading-[1.58] text-muted-foreground">
                  {spec.data.companyContext}
                </p>
              </div>
              <div className="min-w-0 space-y-1.5">
                <h2 className="text-[13px] font-medium text-foreground">
                  Your scenario
                </h2>
                <p className="break-words [overflow-wrap:anywhere] text-[13.5px] leading-[1.58] text-muted-foreground">
                  {spec.data.scenario}
                </p>
              </div>
            </section>
          )}

          {/* Requirements & constraints — hairline editorial lists, zero box soup */}
          <section
            aria-label="Requirements and constraints"
            className="grid gap-8 border-t border-border/60 pt-8 md:grid-cols-2 md:gap-10"
          >
            <NumberedList
              title="Functional requirements"
              items={problem.functionalReqs}
            />
            <NumberedList
              title="System constraints"
              items={problem.nonFunctionalReqs}
            />
          </section>

          {/* Scope */}
          {spec.success && (
            <section
              aria-label="Scope"
              className="grid gap-8 border-t border-border/60 pt-8 md:grid-cols-2 md:gap-10"
            >
              <div className="space-y-3.5">
                <h2 className="text-[15px] font-medium tracking-[-0.015em] text-foreground">
                  In scope
                </h2>
                <ul className="space-y-2.5">
                  {spec.data.inScope.map((item) => (
                    <li
                      key={`in-${item}`}
                      className="flex items-start gap-2.5 text-[13.5px] leading-[1.52] text-foreground/85"
                    >
                      <Check
                        className="mt-1 size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                        strokeWidth={2.2}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3.5">
                <h2 className="text-[15px] font-medium tracking-[-0.015em] text-foreground">
                  Out of scope
                </h2>
                <ul className="space-y-2.5">
                  {spec.data.outOfScope.map((item) => (
                    <li
                      key={`out-${item}`}
                      className="flex items-start gap-2.5 text-[13.5px] leading-[1.52] text-muted-foreground"
                    >
                      <Minus
                        className="mt-1 size-3.5 shrink-0 text-muted-foreground/60"
                        strokeWidth={2}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {/* Scale profile — one clean hairline matrix, zero nested cards */}
          {spec.success && (
            <section
              aria-labelledby="scale-profile-heading"
              className="space-y-4 border-t border-border/60 pt-8"
            >
              <h2
                id="scale-profile-heading"
                className="text-[15px] font-medium tracking-[-0.015em] text-foreground"
              >
                Scale profile
              </h2>

              <div className="overflow-hidden rounded-[16px] border border-border/80 bg-card">
                <dl className="grid grid-cols-1 gap-px bg-border/60 sm:grid-cols-2 lg:grid-cols-3">
                  {scaleMetrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="space-y-1 bg-card px-4 py-3.5"
                    >
                      <dt className="text-[12px] text-muted-foreground">
                        {metric.label}
                      </dt>
                      <dd className="min-w-0 break-words [overflow-wrap:anywhere] text-[13.5px] font-medium tabular-nums text-foreground">
                        {metric.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                {(spec.data.scaleProfile.primaryRegions.length > 0 ||
                  spec.data.scaleProfile.compliance.length > 0) && (
                  <div className="flex flex-wrap items-center gap-1.5 border-t border-border/60 px-4 py-3">
                    {spec.data.scaleProfile.primaryRegions.map((region) => (
                      <span
                        key={region}
                        className="rounded-md bg-[#f4f4f2] px-2 py-0.5 text-[11.5px] font-medium text-foreground/75 dark:bg-[#1a1a1a] dark:text-neutral-300"
                      >
                        {region}
                      </span>
                    ))}
                    {spec.data.scaleProfile.compliance.map((req) => (
                      <span
                        key={req}
                        className="rounded-md bg-[#f4f4f2] px-2 py-0.5 text-[11.5px] font-medium text-foreground/75 dark:bg-[#1a1a1a] dark:text-neutral-300"
                      >
                        {req}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Architecture considerations & follow-ups */}
          {spec.success && (
            <section
              aria-label="Design guidance"
              className="grid gap-8 border-t border-border/60 pt-8 md:grid-cols-2 md:gap-10"
            >
              <NumberedList
                title="Architecture considerations"
                items={spec.data.architectureConsiderations}
              />
              <NumberedList
                title="Follow-up scenarios"
                items={spec.data.followUps}
              />
            </section>
          )}

          {/* Evaluation rubric */}
          {rubric.success && (
            <section
              aria-labelledby="rubric-heading"
              className="space-y-4 border-t border-border/60 pt-8"
            >
              <h2
                id="rubric-heading"
                className="text-[15px] font-medium tracking-[-0.015em] text-foreground"
              >
                What gets evaluated
              </h2>

              <div className="grid gap-8 md:grid-cols-3 md:gap-6">
                <DotList
                  title="Must-have components"
                  dot="bg-[#155dfc]"
                  items={rubric.data.mustHaveComponents}
                />
                <DotList
                  title="Strong signals"
                  dot="bg-emerald-500"
                  items={rubric.data.bonusPoints}
                />
                <DotList
                  title="Common pitfalls"
                  dot="bg-rose-500"
                  items={rubric.data.redFlags}
                />
              </div>
            </section>
          )}
        </article>

        {/* Right: Calm sticky neutral launch rail */}
        <aside
          aria-label="Launch arena"
          className="rounded-[16px] border border-border/80 bg-card p-5 lg:sticky lg:top-8"
        >
          <dl className="space-y-3">
            <div className="flex items-baseline justify-between gap-3 text-[13px]">
              <dt className="text-muted-foreground">Time limit</dt>
              <dd className="font-medium tabular-nums text-foreground">
                {problem.estimatedDurationMinutes} min
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3 text-[13px]">
              <dt className="text-muted-foreground">Requirements</dt>
              <dd className="font-medium tabular-nums text-foreground">
                {totalSpecs} {totalSpecs === 1 ? "spec" : "specs"}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3 text-[13px]">
              <dt className="text-muted-foreground">Follow-ups</dt>
              <dd className="font-medium tabular-nums text-foreground">
                {spec.success ? spec.data.followUps.length : "—"}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3 text-[13px]">
              <dt className="text-muted-foreground">Target level</dt>
              <dd className="font-medium text-foreground">
                {labelize(problem.interviewRole)}
              </dd>
            </div>
          </dl>

          <div className="mt-5 border-t border-border/60 pt-5">
            <Link
              href={`/dashboard/practice/design/${problem.id}/arena`}
              className="btn-tactile-primary button-press-motion flex h-9.5 w-full items-center justify-center gap-1.5 rounded-[9px] ps-4 pe-3.5 text-[13.5px] font-medium"
            >
              Launch arena
              <ArrowUpRight className="size-4" strokeWidth={1.85} />
            </Link>
            <p className="mt-2.5 text-center text-[12px] text-muted-foreground">
              Canvas progress autosaves automatically.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function NumberedList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="space-y-3.5">
      <h2 className="text-[15px] font-medium tracking-[-0.015em] text-foreground">
        {title}
      </h2>
      <ol className="space-y-3">
        {items.map((item, idx) => (
          <li
            key={`${title}-${item}`}
            className="flex items-start gap-3 text-[13.5px] leading-[1.52] text-foreground/85"
          >
            <span className="mt-[2px] w-4 shrink-0 text-[12px] font-medium tabular-nums text-muted-foreground">
              {idx + 1}.
            </span>
            <span className="min-w-0 break-words [overflow-wrap:anywhere]">
              {item}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function DotList({
  title,
  dot,
  items,
}: {
  title: string;
  dot: string;
  items: string[];
}) {
  return (
    <div className="space-y-3">
      <h3 className="text-[13.5px] font-medium text-foreground">{title}</h3>
      <ul className="space-y-2.5">
        {items.map((item) => (
          <li
            key={`${title}-${item}`}
            className="flex items-start gap-2.5 text-[13px] leading-[1.5] text-muted-foreground"
          >
            <span
              aria-hidden="true"
              className={cn("mt-[7px] size-1.5 shrink-0 rounded-full", dot)}
            />
            <span className="min-w-0 break-words [overflow-wrap:anywhere]">
              {item}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
