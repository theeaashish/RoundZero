"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ChevronDown,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useRef, useState, useTransition } from "react";
import {
  type Control,
  type FieldErrors,
  type FieldValues,
  type Path,
  useForm,
} from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { orpcClient } from "@/lib/orpc-client";
import { cn } from "@/lib/utils";
import {
  BUDGET_LEVELS,
  CONSISTENCY_MODELS,
  type GeneratedSystemDesignProblem,
  INTERVIEW_ROLES,
  PRODUCT_STAGES,
  problemGenerationInputSchema,
  SYSTEM_DESIGN_DOMAINS,
  systemDesignProblemSchema,
} from "@/lib/validations/practice";

const ADMIN_FIELD_LIMITS = {
  topic: 100,
  prompt: 2000,
  genScenario: 1000,
  title: 120,
  description: 3000,
  companyContext: 600,
  scenario: 600,
  scaleValue: 120,
  durationMin: 30,
  durationMax: 90,
  listItem: 240,
  tagItem: 40,
  regionItem: 60,
  complianceItem: 80,
  functionalFocusMax: 10,
  nonFunctionalFocusMax: 10,
  functionalReqsMax: 15,
  nonFunctionalReqsMax: 15,
  inScopeMax: 8,
  outOfScopeMax: 6,
  tagsMax: 8,
  architectureConsiderationsMax: 10,
  followUpsMax: 8,
  primaryRegionsMax: 5,
  complianceMax: 6,
  mustHaveComponentsMax: 8,
  bonusPointsMax: 6,
  redFlagsMax: 6,
} as const;

function getArrayError(error: unknown): string | undefined {
  if (!error || typeof error !== "object") return undefined;
  const candidate = error as {
    message?: unknown;
    root?: { message?: unknown };
  };
  if (typeof candidate.message === "string" && candidate.message.length > 0) {
    return candidate.message;
  }
  if (
    typeof candidate.root?.message === "string" &&
    candidate.root.message.length > 0
  ) {
    return candidate.root.message;
  }
  if (Array.isArray(error)) {
    for (const item of error) {
      if (item && typeof item === "object" && "message" in item) {
        const msg = (item as { message?: unknown }).message;
        if (typeof msg === "string" && msg.length > 0) {
          return msg;
        }
      }
    }
  }
  return undefined;
}

function clampDuration(value: number | undefined): number {
  if (value === undefined || Number.isNaN(value)) return 45;
  return Math.min(
    ADMIN_FIELD_LIMITS.durationMax,
    Math.max(ADMIN_FIELD_LIMITS.durationMin, Math.round(value)),
  );
}

const TOPIC_SEEDS = [
  {
    label: "Pastebin service",
    description: "Short URLs, TTL cleanup & reads",
    topic: "Design a Pastebin Service",
    prompt:
      "Focus on short URL generation, expiration/TTL cleanup, high read volume, and rate limiting.",
  },
  {
    label: "Rate limiter",
    description: "Distributed token bucket gateway",
    topic: "Design a Distributed Rate Limiter",
    prompt: "Multi-region API gateway rate limiting with low latency overhead.",
  },
  {
    label: "Twitter feed",
    description: "Fanout timeline & caching",
    topic: "Design Twitter News Feed",
    prompt:
      "Fan-out on write vs read for celebrity users, timeline caching, and push notifications.",
  },
  {
    label: "WhatsApp chat",
    description: "Realtime messaging & presence",
    topic: "Design WhatsApp Messaging",
    prompt:
      "E2E encryption, receipt acknowledgments, presence status, and offline queueing.",
  },
  {
    label: "Netflix streaming",
    description: "Adaptive video & CDN edge",
    topic: "Design Netflix Streaming",
    prompt:
      "Adaptive bitrate streaming, CDN edge caching, and recommendation ingestion.",
  },
  {
    label: "Stripe ledger",
    description: "Idempotency & double-entry ACID",
    topic: "Design Stripe Ledger",
    prompt:
      "Idempotency, double-entry bookkeeping, strict ACID compliance, and audit logs.",
  },
  {
    label: "Uber dispatch",
    description: "Geohash matching & tracking",
    topic: "Design Uber Driver Dispatch",
    prompt:
      "Geohash indexing, driver location tracking, matching algorithms, and surge pricing.",
  },
  {
    label: "Dropbox sync",
    description: "Chunking, dedupe & delta sync",
    topic: "Design Dropbox File Sync",
    prompt: "Chunking, deduplication, delta sync, metadata DB, and S3 storage.",
  },
] as const;

const defaultGenerationValues: z.input<typeof problemGenerationInputSchema> = {
  topic: "",
  prompt: "",
  domain: "DATA",
  complexity: "MEDIUM",
  interviewRole: "SENIOR",
  estimatedDurationMinutes: 45,
  productStage: "GROWTH",
  scenario: "",
  functionalFocus: [],
  nonFunctionalFocus: [],
  dailyActiveUsers: "",
  peakRequestsPerSecond: "",
  readWriteRatio: "",
  latencyTarget: "",
  availabilityTarget: "",
  primaryRegions: [],
  consistencyModel: "EVENTUAL",
  budget: "BALANCED",
  compliance: [],
};

const defaultProblemValues: z.infer<typeof systemDesignProblemSchema> = {
  title: "",
  description: "",
  functionalReqs: [],
  nonFunctionalReqs: [],
  complexity: "MEDIUM",
  domain: "DATA",
  interviewRole: "SENIOR",
  estimatedDurationMinutes: 45,
  companyContext: "",
  scenario: "",
  inScope: [],
  outOfScope: [],
  tags: [],
  architectureConsiderations: [],
  followUps: [],
  scaleProfile: {
    dailyActiveUsers: "",
    peakRequestsPerSecond: "",
    readWriteRatio: "",
    averagePayloadSize: "",
    latencySlo: "",
    availabilitySlo: "",
    dataRetention: "",
    primaryRegions: [],
    consistencyModel: "EVENTUAL",
    growthExpectation: "",
    budget: "BALANCED",
    compliance: [],
  },
  evaluationRubric: {
    mustHaveComponents: [],
    bonusPoints: [],
    redFlags: [],
  },
};

function formatLabel(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default function NewDesignProblemPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isSaving, setIsSaving] = useState(false);
  const savingRef = useRef(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [activeTab, setActiveTab] = useState("brief");
  const [draftVersion, setDraftVersion] = useState(0);
  const [generated, setGenerated] =
    useState<GeneratedSystemDesignProblem | null>(null);

  const genForm = useForm<
    z.input<typeof problemGenerationInputSchema>,
    undefined,
    z.infer<typeof problemGenerationInputSchema>
  >({
    resolver: zodResolver(problemGenerationInputSchema),
    defaultValues: defaultGenerationValues,
  });

  const saveForm = useForm<z.infer<typeof systemDesignProblemSchema>>({
    resolver: zodResolver(systemDesignProblemSchema),
    defaultValues: defaultProblemValues,
  });

  const onGenerate = genForm.handleSubmit((values) => {
    startTransition(async () => {
      try {
        const result = await orpcClient.practice.generateProblem(values);
        setGenerated(result);
        setDraftVersion((version) => version + 1);
        setActiveTab("brief");
        saveForm.reset(result);
        toast.success("Problem draft generated.");
      } catch {
        toast.error("Generation failed. Please try again.");
      }
    });
  });

  const handleInvalidSave = (
    errors: FieldErrors<z.infer<typeof systemDesignProblemSchema>>,
  ) => {
    const scopeKeys = [
      "functionalReqs",
      "nonFunctionalReqs",
      "inScope",
      "outOfScope",
      "architectureConsiderations",
      "followUps",
    ] as const;

    if (errors.scaleProfile) {
      setActiveTab("scale");
      toast.error("Fix validation errors in the Scale tab before saving.");
      return;
    }
    if (errors.evaluationRubric) {
      setActiveTab("rubric");
      toast.error("Fix validation errors in the Rubric tab before saving.");
      return;
    }
    if (scopeKeys.some((key) => errors[key])) {
      setActiveTab("scope");
      toast.error("Fix validation errors in the Scope tab before saving.");
      return;
    }
    setActiveTab("brief");
    toast.error("Fix validation errors in the Brief tab before saving.");
  };

  const onSave = saveForm.handleSubmit(async (values) => {
    if (savingRef.current) return;
    savingRef.current = true;
    setIsSaving(true);
    try {
      await orpcClient.practice.createProblem(values);
      toast.success("Saved to problem library.");
      router.push("/dashboard/practice/design");
    } catch {
      toast.error("Failed to save problem.");
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  }, handleInvalidSave);

  const reset = () => {
    setGenerated(null);
    setDraftVersion((version) => version + 1);
    setActiveTab("brief");
    genForm.reset(defaultGenerationValues);
    saveForm.reset(defaultProblemValues);
  };

  const selectedTopic = genForm.watch("topic");
  const totalRequirements =
    (saveForm.watch("functionalReqs")?.filter(Boolean).length ?? 0) +
    (saveForm.watch("nonFunctionalReqs")?.filter(Boolean).length ?? 0);
  const totalFollowUps =
    saveForm.watch("followUps")?.filter(Boolean).length ?? 0;
  const totalTags = saveForm.watch("tags")?.filter(Boolean).length ?? 0;

  return (
    <div
      className={cn(
        "mx-auto w-full space-y-7 px-4 py-7 sm:px-6 md:py-9",
        generated ? "max-w-[1160px]" : "max-w-[960px]",
      )}
    >
      <div className="space-y-4">
        <Link
          href="/dashboard/practice/design"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          System design
        </Link>

        <header className="flex flex-col gap-4 border-b border-border/70 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-1">
            <h1 className="text-[26px] font-semibold tracking-[-0.025em] text-foreground">
              {generated ? "Review generated problem" : "Problem generator"}
            </h1>
            <p className="max-w-[62ch] text-[14px] text-muted-foreground">
              {generated
                ? "Edit the brief, scope, scale profile, and rubric before publishing to the system design library."
                : "Describe a system design prompt to draft requirements, scale targets, follow-up twists, and a scoring rubric."}
            </p>
          </div>

          {generated ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={reset}
                className="btn-tactile-outline button-press-motion inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-[8px] px-3 text-[13px] font-medium"
              >
                <RotateCcw className="size-3.5" />
                Start over
              </button>
              <button
                type="button"
                onClick={onGenerate}
                disabled={isPending}
                className="btn-tactile-outline button-press-motion inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-[8px] px-3 text-[13px] font-medium disabled:cursor-not-allowed"
              >
                {isPending ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : null}
                Regenerate
              </button>
              <button
                type="button"
                onClick={onSave}
                disabled={isSaving}
                className="btn-tactile-primary button-press-motion inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-[8px] px-3.5 text-[13px] font-medium disabled:cursor-not-allowed"
              >
                {isSaving ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Save className="size-3.5" />
                )}
                Save to library
              </button>
            </div>
          ) : null}
        </header>
      </div>

      {!generated ? (
        <Form {...genForm}>
          <form className="space-y-6" onSubmit={onGenerate}>
            {/* Topic composer */}
            <section className="space-y-5 rounded-[16px] border border-border/80 bg-card p-5 sm:p-6">
              <FormField
                control={genForm.control}
                name="topic"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[13.5px] font-medium text-foreground">
                      Prompt title
                    </FormLabel>
                    <FormControl>
                      <Input
                        autoComplete="off"
                        maxLength={ADMIN_FIELD_LIMITS.topic}
                        className="h-10 rounded-[9px] text-[14px]"
                        placeholder="e.g. Design a distributed rate limiter"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-2">
                <p className="text-[12.5px] font-medium text-muted-foreground">
                  Quick seeds
                </p>
                <div className="flex flex-wrap gap-2">
                  {TOPIC_SEEDS.map((seed) => {
                    const isSelected = selectedTopic === seed.topic;
                    return (
                      <button
                        key={seed.label}
                        type="button"
                        onClick={() => {
                          genForm.setValue("topic", seed.topic, {
                            shouldValidate: true,
                          });
                          genForm.setValue("prompt", seed.prompt, {
                            shouldValidate: true,
                          });
                        }}
                        className={cn(
                          "button-press-motion cursor-pointer rounded-full px-3 py-1.5 text-[12.5px] font-medium transition-colors",
                          isSelected
                            ? "bg-foreground text-background"
                            : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground",
                        )}
                      >
                        {seed.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <FormField
                control={genForm.control}
                name="prompt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[13.5px] font-medium text-foreground">
                      Focus instructions{" "}
                      <span className="font-normal text-muted-foreground">
                        (optional)
                      </span>
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        rows={3}
                        maxLength={ADMIN_FIELD_LIMITS.prompt}
                        className="cmdk-scroll rounded-[9px] text-[13.5px]"
                        placeholder="Emphasize specific trade-offs, failure modes, or API guarantees."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid gap-4 border-t border-border/70 pt-5 sm:grid-cols-2 md:grid-cols-4">
                <SelectField
                  control={genForm.control}
                  name="domain"
                  label="Domain"
                  options={SYSTEM_DESIGN_DOMAINS}
                />
                <SelectField
                  control={genForm.control}
                  name="complexity"
                  label="Difficulty"
                  options={["EASY", "MEDIUM", "HARD"]}
                />
                <SelectField
                  control={genForm.control}
                  name="interviewRole"
                  label="Target role"
                  options={INTERVIEW_ROLES}
                />
                <FormField
                  control={genForm.control}
                  name="estimatedDurationMinutes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[13px] font-medium">
                        Duration (min)
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={ADMIN_FIELD_LIMITS.durationMin}
                          max={ADMIN_FIELD_LIMITS.durationMax}
                          className="h-9 rounded-[8px] tabular-nums"
                          value={
                            field.value === undefined ||
                            Number.isNaN(field.value)
                              ? ""
                              : field.value
                          }
                          onChange={(event) => {
                            const raw = event.target.value;
                            field.onChange(
                              raw === "" ? Number.NaN : Number(raw),
                            );
                          }}
                          onBlur={() => {
                            field.onChange(clampDuration(field.value));
                            field.onBlur();
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </section>

            {/* Optional scale disclosure */}
            <section className="overflow-hidden rounded-[14px] border border-border/80 bg-muted/30">
              <button
                type="button"
                aria-expanded={showAdvanced}
                onClick={() => setShowAdvanced((prev) => !prev)}
                className="flex w-full cursor-pointer items-center justify-between px-5 py-3.5 text-start text-[13.5px] font-medium text-foreground transition-colors hover:bg-muted/50"
              >
                <span>
                  Scale &amp; SLO targets{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </span>
                <ChevronDown
                  className={cn(
                    "size-4 text-muted-foreground motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out",
                    showAdvanced && "rotate-180",
                  )}
                />
              </button>

              {showAdvanced ? (
                <div className="space-y-6 border-t border-border/70 bg-card p-5 sm:p-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    <FormField
                      control={genForm.control}
                      name="scenario"
                      render={({ field }) => (
                        <FormItem className="md:col-span-2">
                          <FormLabel className="text-[13px] font-medium">
                            Scenario context
                          </FormLabel>
                          <FormControl>
                            <Textarea
                              rows={3}
                              maxLength={ADMIN_FIELD_LIMITS.genScenario}
                              className="rounded-[8px]"
                              placeholder="Describe the launch scenario or business constraint."
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <SelectField
                      control={genForm.control}
                      name="productStage"
                      label="Product stage"
                      options={PRODUCT_STAGES}
                    />
                    <FormField
                      control={genForm.control}
                      name="dailyActiveUsers"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[13px] font-medium">
                            Daily active users
                          </FormLabel>
                          <FormControl>
                            <Input
                              maxLength={ADMIN_FIELD_LIMITS.scaleValue}
                              className="h-9 rounded-[8px]"
                              placeholder="e.g. 8M DAU"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={genForm.control}
                      name="peakRequestsPerSecond"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[13px] font-medium">
                            Peak requests / sec
                          </FormLabel>
                          <FormControl>
                            <Input
                              maxLength={ADMIN_FIELD_LIMITS.scaleValue}
                              className="h-9 rounded-[8px]"
                              placeholder="e.g. 35k RPS peak"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={genForm.control}
                      name="readWriteRatio"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[13px] font-medium">
                            Read / write ratio
                          </FormLabel>
                          <FormControl>
                            <Input
                              maxLength={ADMIN_FIELD_LIMITS.scaleValue}
                              className="h-9 rounded-[8px]"
                              placeholder="e.g. 90:10"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={genForm.control}
                      name="latencyTarget"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[13px] font-medium">
                            Latency target
                          </FormLabel>
                          <FormControl>
                            <Input
                              maxLength={ADMIN_FIELD_LIMITS.scaleValue}
                              className="h-9 rounded-[8px]"
                              placeholder="e.g. P95 < 200ms"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={genForm.control}
                      name="availabilityTarget"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[13px] font-medium">
                            Availability target
                          </FormLabel>
                          <FormControl>
                            <Input
                              maxLength={ADMIN_FIELD_LIMITS.scaleValue}
                              className="h-9 rounded-[8px]"
                              placeholder="e.g. 99.95%"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <SelectField
                      control={genForm.control}
                      name="consistencyModel"
                      label="Consistency model"
                      options={CONSISTENCY_MODELS}
                    />
                    <SelectField
                      control={genForm.control}
                      name="budget"
                      label="Budget posture"
                      options={BUDGET_LEVELS}
                    />
                  </div>

                  <div className="grid gap-6 border-t border-border/70 pt-6 lg:grid-cols-2">
                    <EditableStringList
                      label="Functional focus"
                      description="Product capabilities to emphasize."
                      values={genForm.watch("functionalFocus") ?? []}
                      onChange={(values) =>
                        genForm.setValue("functionalFocus", values, {
                          shouldValidate: true,
                        })
                      }
                      addLabel="Add focus item"
                      placeholder="e.g. Short URL generation, TTL cleanup"
                      maxItems={ADMIN_FIELD_LIMITS.functionalFocusMax}
                      maxItemLength={ADMIN_FIELD_LIMITS.listItem}
                      error={getArrayError(
                        genForm.formState.errors.functionalFocus,
                      )}
                    />
                    <EditableStringList
                      label="Non-functional focus"
                      description="Constraints to emphasize during review."
                      values={genForm.watch("nonFunctionalFocus") ?? []}
                      onChange={(values) =>
                        genForm.setValue("nonFunctionalFocus", values, {
                          shouldValidate: true,
                        })
                      }
                      addLabel="Add constraint"
                      placeholder="e.g. Multi-region failover, rate limiting"
                      maxItems={ADMIN_FIELD_LIMITS.nonFunctionalFocusMax}
                      maxItemLength={ADMIN_FIELD_LIMITS.listItem}
                      error={getArrayError(
                        genForm.formState.errors.nonFunctionalFocus,
                      )}
                    />
                  </div>
                </div>
              ) : null}
            </section>

            <div className="flex items-center justify-end">
              <button
                type="submit"
                disabled={isPending}
                className="btn-tactile-primary button-press-motion inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[9px] px-5 text-[14px] font-medium disabled:cursor-not-allowed"
              >
                {isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Generating draft...
                  </>
                ) : (
                  "Generate problem draft"
                )}
              </button>
            </div>
          </form>
        </Form>
      ) : (
        <Form {...saveForm}>
          <form
            key={draftVersion}
            className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]"
            onSubmit={onSave}
          >
            <div className="min-w-0">
              <Tabs
                value={activeTab}
                onValueChange={setActiveTab}
                className="space-y-5"
              >
                <TabsList className="grid h-10 w-full grid-cols-4 rounded-[10px] bg-muted p-1">
                  <TabsTrigger
                    value="brief"
                    className="rounded-[7px] text-[13px] font-medium"
                  >
                    Brief
                  </TabsTrigger>
                  <TabsTrigger
                    value="scope"
                    className="rounded-[7px] text-[13px] font-medium"
                  >
                    Scope
                  </TabsTrigger>
                  <TabsTrigger
                    value="scale"
                    className="rounded-[7px] text-[13px] font-medium"
                  >
                    Scale
                  </TabsTrigger>
                  <TabsTrigger
                    value="rubric"
                    className="rounded-[7px] text-[13px] font-medium"
                  >
                    Rubric
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="brief" className="space-y-5">
                  <section className="rounded-[16px] border border-border/80 bg-card p-5 sm:p-6">
                    <div className="grid gap-5 md:grid-cols-2">
                      <FormField
                        control={saveForm.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem className="md:col-span-2">
                            <FormLabel className="text-[13px] font-medium">
                              Problem title
                            </FormLabel>
                            <FormControl>
                              <Input
                                maxLength={ADMIN_FIELD_LIMITS.title}
                                className="h-9 rounded-[8px]"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={saveForm.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem className="md:col-span-2">
                            <FormLabel className="text-[13px] font-medium">
                              Description
                            </FormLabel>
                            <FormControl>
                              <Textarea
                                rows={5}
                                maxLength={ADMIN_FIELD_LIMITS.description}
                                className="rounded-[8px]"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={saveForm.control}
                        name="companyContext"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[13px] font-medium">
                              Company context
                            </FormLabel>
                            <FormControl>
                              <Textarea
                                rows={4}
                                maxLength={ADMIN_FIELD_LIMITS.companyContext}
                                className="rounded-[8px]"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={saveForm.control}
                        name="scenario"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[13px] font-medium">
                              Scenario
                            </FormLabel>
                            <FormControl>
                              <Textarea
                                rows={4}
                                maxLength={ADMIN_FIELD_LIMITS.scenario}
                                className="rounded-[8px]"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <SelectField
                        control={saveForm.control}
                        name="domain"
                        label="Domain"
                        options={SYSTEM_DESIGN_DOMAINS}
                      />
                      <SelectField
                        control={saveForm.control}
                        name="complexity"
                        label="Difficulty"
                        options={["EASY", "MEDIUM", "HARD"]}
                      />
                      <SelectField
                        control={saveForm.control}
                        name="interviewRole"
                        label="Target role"
                        options={INTERVIEW_ROLES}
                      />

                      <FormField
                        control={saveForm.control}
                        name="estimatedDurationMinutes"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[13px] font-medium">
                              Duration (min)
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min={ADMIN_FIELD_LIMITS.durationMin}
                                max={ADMIN_FIELD_LIMITS.durationMax}
                                className="h-9 rounded-[8px] tabular-nums"
                                value={
                                  Number.isNaN(field.value) ? "" : field.value
                                }
                                onChange={(event) => {
                                  const raw = event.target.value;
                                  field.onChange(
                                    raw === "" ? Number.NaN : Number(raw),
                                  );
                                }}
                                onBlur={() => {
                                  field.onChange(clampDuration(field.value));
                                  field.onBlur();
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </section>

                  <section className="rounded-[16px] border border-border/80 bg-card p-5 sm:p-6">
                    <EditableStringList
                      label="Tags"
                      description="Short labels used for filtering and search."
                      values={saveForm.watch("tags")}
                      onChange={(values) =>
                        saveForm.setValue("tags", values, {
                          shouldValidate: true,
                        })
                      }
                      addLabel="Add tag"
                      placeholder="e.g. sharding"
                      maxItems={ADMIN_FIELD_LIMITS.tagsMax}
                      maxItemLength={ADMIN_FIELD_LIMITS.tagItem}
                      error={getArrayError(saveForm.formState.errors.tags)}
                    />
                  </section>
                </TabsContent>

                <TabsContent value="scope" className="space-y-5">
                  <TwoColumnLists
                    left={
                      <EditableStringList
                        label="Functional requirements"
                        description="Capabilities the candidate must support."
                        values={saveForm.watch("functionalReqs")}
                        onChange={(values) =>
                          saveForm.setValue("functionalReqs", values, {
                            shouldValidate: true,
                          })
                        }
                        addLabel="Add requirement"
                        placeholder="e.g. Users can publish content"
                        maxItems={ADMIN_FIELD_LIMITS.functionalReqsMax}
                        maxItemLength={ADMIN_FIELD_LIMITS.listItem}
                        error={getArrayError(
                          saveForm.formState.errors.functionalReqs,
                        )}
                      />
                    }
                    right={
                      <EditableStringList
                        label="Non-functional requirements"
                        description="Scale, latency, durability, and reliability."
                        values={saveForm.watch("nonFunctionalReqs")}
                        onChange={(values) =>
                          saveForm.setValue("nonFunctionalReqs", values, {
                            shouldValidate: true,
                          })
                        }
                        addLabel="Add constraint"
                        placeholder="e.g. P99 read latency under 400ms"
                        maxItems={ADMIN_FIELD_LIMITS.nonFunctionalReqsMax}
                        maxItemLength={ADMIN_FIELD_LIMITS.listItem}
                        error={getArrayError(
                          saveForm.formState.errors.nonFunctionalReqs,
                        )}
                      />
                    }
                  />

                  <TwoColumnLists
                    left={
                      <EditableStringList
                        label="In scope"
                        description="What candidates should design during the session."
                        values={saveForm.watch("inScope")}
                        onChange={(values) =>
                          saveForm.setValue("inScope", values, {
                            shouldValidate: true,
                          })
                        }
                        addLabel="Add in-scope item"
                        placeholder="e.g. API design and data model"
                        maxItems={ADMIN_FIELD_LIMITS.inScopeMax}
                        maxItemLength={ADMIN_FIELD_LIMITS.listItem}
                        error={getArrayError(saveForm.formState.errors.inScope)}
                      />
                    }
                    right={
                      <EditableStringList
                        label="Out of scope"
                        description="Guardrails that keep the prompt time-boxed."
                        values={saveForm.watch("outOfScope")}
                        onChange={(values) =>
                          saveForm.setValue("outOfScope", values, {
                            shouldValidate: true,
                          })
                        }
                        addLabel="Add exclusion"
                        placeholder="e.g. Billing system"
                        maxItems={ADMIN_FIELD_LIMITS.outOfScopeMax}
                        maxItemLength={ADMIN_FIELD_LIMITS.listItem}
                        error={getArrayError(
                          saveForm.formState.errors.outOfScope,
                        )}
                      />
                    }
                  />

                  <TwoColumnLists
                    left={
                      <EditableStringList
                        label="Architecture considerations"
                        description="Key trade-offs reviewers expect candidates to cover."
                        values={saveForm.watch("architectureConsiderations")}
                        onChange={(values) =>
                          saveForm.setValue(
                            "architectureConsiderations",
                            values,
                            {
                              shouldValidate: true,
                            },
                          )
                        }
                        addLabel="Add consideration"
                        placeholder="e.g. Cache invalidation strategy"
                        maxItems={
                          ADMIN_FIELD_LIMITS.architectureConsiderationsMax
                        }
                        maxItemLength={ADMIN_FIELD_LIMITS.listItem}
                        error={getArrayError(
                          saveForm.formState.errors.architectureConsiderations,
                        )}
                      />
                    }
                    right={
                      <EditableStringList
                        label="Follow-up prompts"
                        description="Twist scenarios for deeper rounds."
                        values={saveForm.watch("followUps")}
                        onChange={(values) =>
                          saveForm.setValue("followUps", values, {
                            shouldValidate: true,
                          })
                        }
                        addLabel="Add follow-up"
                        placeholder="e.g. Traffic spikes 10x during live events"
                        maxItems={ADMIN_FIELD_LIMITS.followUpsMax}
                        maxItemLength={ADMIN_FIELD_LIMITS.listItem}
                        error={getArrayError(
                          saveForm.formState.errors.followUps,
                        )}
                      />
                    }
                  />
                </TabsContent>

                <TabsContent value="scale" className="space-y-5">
                  <section className="rounded-[16px] border border-border/80 bg-card p-5 sm:p-6">
                    <div className="grid gap-5 md:grid-cols-2">
                      <NestedTextField
                        control={saveForm.control}
                        name="scaleProfile.dailyActiveUsers"
                        label="Daily active users"
                      />
                      <NestedTextField
                        control={saveForm.control}
                        name="scaleProfile.peakRequestsPerSecond"
                        label="Peak requests / sec"
                      />
                      <NestedTextField
                        control={saveForm.control}
                        name="scaleProfile.readWriteRatio"
                        label="Read / write ratio"
                      />
                      <NestedTextField
                        control={saveForm.control}
                        name="scaleProfile.averagePayloadSize"
                        label="Average payload size"
                      />
                      <NestedTextField
                        control={saveForm.control}
                        name="scaleProfile.latencySlo"
                        label="Latency SLO"
                      />
                      <NestedTextField
                        control={saveForm.control}
                        name="scaleProfile.availabilitySlo"
                        label="Availability SLO"
                      />
                      <NestedTextField
                        control={saveForm.control}
                        name="scaleProfile.dataRetention"
                        label="Data retention"
                      />
                      <NestedTextField
                        control={saveForm.control}
                        name="scaleProfile.growthExpectation"
                        label="Growth expectation"
                      />
                      <SelectField
                        control={saveForm.control}
                        name="scaleProfile.consistencyModel"
                        label="Consistency model"
                        options={CONSISTENCY_MODELS}
                      />
                      <SelectField
                        control={saveForm.control}
                        name="scaleProfile.budget"
                        label="Budget"
                        options={BUDGET_LEVELS}
                      />
                    </div>
                  </section>

                  <TwoColumnLists
                    left={
                      <EditableStringList
                        label="Primary regions"
                        description="Regions the architecture should support."
                        values={saveForm.watch("scaleProfile.primaryRegions")}
                        onChange={(values) =>
                          saveForm.setValue(
                            "scaleProfile.primaryRegions",
                            values,
                            {
                              shouldValidate: true,
                            },
                          )
                        }
                        addLabel="Add region"
                        placeholder="e.g. us-west-2"
                        maxItems={ADMIN_FIELD_LIMITS.primaryRegionsMax}
                        maxItemLength={ADMIN_FIELD_LIMITS.regionItem}
                        error={getArrayError(
                          saveForm.formState.errors.scaleProfile
                            ?.primaryRegions,
                        )}
                      />
                    }
                    right={
                      <EditableStringList
                        label="Compliance"
                        description="Regulatory or contractual constraints."
                        values={saveForm.watch("scaleProfile.compliance")}
                        onChange={(values) =>
                          saveForm.setValue("scaleProfile.compliance", values, {
                            shouldValidate: true,
                          })
                        }
                        addLabel="Add compliance item"
                        placeholder="e.g. SOC 2"
                        maxItems={ADMIN_FIELD_LIMITS.complianceMax}
                        maxItemLength={ADMIN_FIELD_LIMITS.complianceItem}
                        error={getArrayError(
                          saveForm.formState.errors.scaleProfile?.compliance,
                        )}
                      />
                    }
                  />
                </TabsContent>

                <TabsContent value="rubric" className="space-y-5">
                  <TwoColumnLists
                    left={
                      <EditableStringList
                        label="Must-have components"
                        description="Baseline expectations for a passing diagram."
                        values={saveForm.watch(
                          "evaluationRubric.mustHaveComponents",
                        )}
                        onChange={(values) =>
                          saveForm.setValue(
                            "evaluationRubric.mustHaveComponents",
                            values,
                            { shouldValidate: true },
                          )
                        }
                        addLabel="Add must-have"
                        placeholder="e.g. Read cache or CDN"
                        maxItems={ADMIN_FIELD_LIMITS.mustHaveComponentsMax}
                        maxItemLength={ADMIN_FIELD_LIMITS.listItem}
                        error={getArrayError(
                          saveForm.formState.errors.evaluationRubric
                            ?.mustHaveComponents,
                        )}
                      />
                    }
                    right={
                      <EditableStringList
                        label="Bonus points"
                        description="Signals of a stronger architectural solution."
                        values={saveForm.watch("evaluationRubric.bonusPoints")}
                        onChange={(values) =>
                          saveForm.setValue(
                            "evaluationRubric.bonusPoints",
                            values,
                            {
                              shouldValidate: true,
                            },
                          )
                        }
                        addLabel="Add bonus item"
                        placeholder="e.g. Clear hot-key mitigation"
                        maxItems={ADMIN_FIELD_LIMITS.bonusPointsMax}
                        maxItemLength={ADMIN_FIELD_LIMITS.listItem}
                        error={getArrayError(
                          saveForm.formState.errors.evaluationRubric
                            ?.bonusPoints,
                        )}
                      />
                    }
                  />

                  <section className="rounded-[16px] border border-border/80 bg-card p-5 sm:p-6">
                    <EditableStringList
                      label="Red flags"
                      description="Mistakes the evaluator should penalize."
                      values={saveForm.watch("evaluationRubric.redFlags")}
                      onChange={(values) =>
                        saveForm.setValue("evaluationRubric.redFlags", values, {
                          shouldValidate: true,
                        })
                      }
                      addLabel="Add red flag"
                      placeholder="e.g. Single write primary with no failover"
                      maxItems={ADMIN_FIELD_LIMITS.redFlagsMax}
                      maxItemLength={ADMIN_FIELD_LIMITS.listItem}
                      error={getArrayError(
                        saveForm.formState.errors.evaluationRubric?.redFlags,
                      )}
                    />
                  </section>
                </TabsContent>
              </Tabs>
            </div>

            <aside className="space-y-4">
              <div className="sticky top-6 space-y-5 rounded-[16px] border border-border/80 bg-card p-5">
                <h2 className="text-[14px] font-semibold text-foreground">
                  Publish summary
                </h2>

                <dl className="divide-y divide-border/60 text-[13px]">
                  <SummaryRow
                    label="Requirements"
                    value={String(totalRequirements)}
                  />
                  <SummaryRow
                    label="Follow-ups"
                    value={String(totalFollowUps)}
                  />
                  <SummaryRow label="Tags" value={String(totalTags)} />
                  <SummaryRow
                    label="Duration"
                    value={`${saveForm.watch("estimatedDurationMinutes")} min`}
                  />
                  <SummaryRow
                    label="Target role"
                    value={formatLabel(saveForm.watch("interviewRole"))}
                  />
                </dl>

                <div className="space-y-2 pt-1">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="btn-tactile-primary button-press-motion inline-flex h-9.5 w-full cursor-pointer items-center justify-center gap-2 rounded-[9px] px-4 text-[13.5px] font-medium disabled:cursor-not-allowed"
                  >
                    {isSaving ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Save className="size-4" />
                    )}
                    Save to library
                  </button>
                  <button
                    type="button"
                    onClick={onGenerate}
                    disabled={isPending}
                    className="btn-tactile-outline button-press-motion inline-flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-[9px] px-4 text-[13px] font-medium disabled:cursor-not-allowed"
                  >
                    {isPending ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : null}
                    Regenerate from brief
                  </button>
                </div>
              </div>
            </aside>
          </form>
        </Form>
      )}
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-end font-medium text-foreground tabular-nums break-words [overflow-wrap:anywhere]">
        {value}
      </dd>
    </div>
  );
}

function TwoColumnLists({
  left,
  right,
}: {
  left: ReactNode;
  right: ReactNode;
}) {
  return (
    <section className="grid gap-5 lg:grid-cols-2">
      <div className="min-w-0 rounded-[16px] border border-border/80 bg-card p-5 sm:p-6">
        {left}
      </div>
      <div className="min-w-0 rounded-[16px] border border-border/80 bg-card p-5 sm:p-6">
        {right}
      </div>
    </section>
  );
}

function EditableStringList({
  label,
  description,
  values,
  onChange,
  addLabel,
  placeholder,
  maxItems,
  maxItemLength,
  error,
}: {
  label: string;
  description: string;
  values: string[];
  onChange: (values: string[]) => void;
  addLabel: string;
  placeholder: string;
  maxItems: number;
  maxItemLength: number;
  error?: string;
}) {
  const [rowIds, setRowIds] = useState<string[]>(() =>
    values.map(() => crypto.randomUUID()),
  );
  const stableIds =
    rowIds.length === values.length
      ? rowIds
      : values.map((_, index) => rowIds[index] ?? `row-${index}`);
  const atLimit = values.length >= maxItems;

  return (
    <div className="min-w-0 space-y-3.5">
      <div className="space-y-0.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[13.5px] font-semibold text-foreground">
            {label}
          </h3>
          <span className="text-[12px] font-medium text-muted-foreground tabular-nums">
            {values.filter(Boolean).length} / {maxItems}
          </span>
        </div>
        <p className="text-[12.5px] text-muted-foreground">{description}</p>
      </div>

      <div className="space-y-2">
        {values.map((value, index) => (
          <div key={stableIds[index]} className="flex items-center gap-1.5">
            <Input
              value={value}
              maxLength={maxItemLength}
              onChange={(event) => {
                const next = [...values];
                next[index] = event.target.value;
                onChange(next);
              }}
              placeholder={placeholder}
              className="h-9 min-w-0 flex-1 rounded-[8px] text-[13px]"
            />
            <button
              type="button"
              aria-label={`Remove ${label} item ${index + 1}`}
              onClick={() => {
                setRowIds((prev) =>
                  prev
                    .slice(0, values.length)
                    .filter((_, item) => item !== index),
                );
                onChange(values.filter((_, item) => item !== index));
              }}
              className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[7px] text-muted-foreground transition-colors hover:bg-rose-500/10 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:hover:text-rose-400"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        ))}
      </div>

      {error ? (
        <p role="alert" className="text-[12.5px] font-medium text-destructive">
          {error}
        </p>
      ) : null}

      <button
        type="button"
        disabled={atLimit}
        onClick={() => {
          if (atLimit) return;
          setRowIds((prev) => {
            const synced = values.map(
              (_, index) => prev[index] ?? crypto.randomUUID(),
            );
            return [...synced, crypto.randomUUID()];
          });
          onChange([...values, ""]);
        }}
        className="inline-flex h-8.5 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[8px] border border-dashed border-border bg-transparent text-[12.5px] font-medium text-muted-foreground transition-colors hover:border-foreground/30 hover:bg-muted/50 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Plus className="size-3.5" />
        {atLimit ? `Limit reached (${maxItems})` : addLabel}
      </button>
    </div>
  );
}

function SelectField<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  options,
}: {
  control: Control<TFieldValues>;
  name: Path<TFieldValues>;
  label: string;
  options: readonly string[];
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel className="text-[13px] font-medium">{label}</FormLabel>
          <Select value={field.value} onValueChange={field.onChange}>
            <FormControl>
              <SelectTrigger className="h-9 w-full rounded-[8px] text-[13px]">
                <SelectValue />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option} value={option}>
                  {formatLabel(option)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

function NestedTextField<TFieldValues extends FieldValues>({
  control,
  name,
  label,
}: {
  control: Control<TFieldValues>;
  name: Path<TFieldValues>;
  label: string;
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel className="text-[13px] font-medium">{label}</FormLabel>
          <FormControl>
            <Input
              maxLength={ADMIN_FIELD_LIMITS.scaleValue}
              className="h-9 rounded-[8px] text-[13px]"
              {...field}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
