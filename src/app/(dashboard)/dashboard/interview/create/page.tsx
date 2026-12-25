"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Form } from "@/components/ui/form";
import { useSidebar } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { ModeToggle } from "@/components/ui/theme-toggle";
import { UpgradePlanDialog } from "@/components/upgrade-plan-dialog";
import { orpc, orpcClient } from "@/lib/orpc-client";
import {
  type CreateInterviewSchemaType,
  createInterviewSchema,
  FIELD_LIMITS,
} from "@/lib/zod-schemas/create-interview";
import {
  type CreateInterviewInput,
  mapTypeQueryParam,
} from "./_components/config";
import { ContextDisclosure } from "./_components/context-disclosure";
import { FormatPicker } from "./_components/format-picker";
import { LoopPreviewRail } from "./_components/loop-preview-rail";
import { ResumeSection } from "./_components/resume-section";
import { RoleDetails } from "./_components/role-details";

function RoundedSidebarGlyph() {
  return (
    <svg viewBox="0 0 18 18" fill="none" aria-hidden="true" className="size-4">
      <rect
        x="2"
        y="3"
        width="14"
        height="12"
        rx="3.2"
        stroke="currentColor"
        strokeWidth="1.45"
      />
      <path
        d="M6.75 3.75v10.5"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CreateInterviewBuilder() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toggleSidebar } = useSidebar();
  const appliedQueryRef = useRef<string | null>(null);
  const activeUploadKey = useRef<string | null>(null);
  const submittingRef = useRef(false);
  const queryClient = useQueryClient();

  const [resumeKey, setResumeKey] = useState<string | null>(null);
  const [resumeFilename, setResumeFilename] = useState<string | null>(null);
  const [resumeId, setResumeId] = useState<string | null>(null);
  const [selectedLibraryTitle, setSelectedLibraryTitle] = useState<
    string | null
  >(null);
  const [uploaderResetKey, setUploaderResetKey] = useState(0);
  const [showUpgradeDialog, setShowUpgradeDialog] = useState(false);

  const { data: billingData } = useQuery(
    orpc.billing.getState.queryOptions({
      meta: { suppressErrorToast: true },
      input: {},
      staleTime: 1000 * 30,
    }),
  );

  const form = useForm<CreateInterviewInput>({
    resolver: zodResolver(createInterviewSchema),
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      jobTitle: "",
      resumeText: "",
      includeDSA: false,
      type: "TECHNICAL",
      experienceLevel: "mid",
      techStack: "",
      companyName: "",
      jobDescription: "",
    },
  });

  useEffect(() => {
    const currentQuery = searchParams.toString();
    if (appliedQueryRef.current === currentQuery) return;
    appliedQueryRef.current = currentQuery;

    const mappedType = mapTypeQueryParam(searchParams.get("type"));
    const roleParam = searchParams.get("role")?.trim();

    if (mappedType) {
      form.setValue("type", mappedType);
    }
    if (roleParam) {
      form.setValue("jobTitle", roleParam.slice(0, FIELD_LIMITS.jobTitle.max), {
        shouldValidate: true,
      });
    }
  }, [form, searchParams]);

  const { mutate: createInterview, isPending: isCreating } = useMutation({
    mutationFn: async (
      values: CreateInterviewSchemaType & {
        resumeKey?: string;
        resumeFilename?: string;
        resumeId?: string;
      },
    ) => orpcClient.interview.create(values),
    onSuccess: (data: { interviewId: string }) => {
      for (const procedures of [orpc.interview, orpc.analytics, orpc.billing]) {
        void queryClient.invalidateQueries({ queryKey: procedures.key() });
      }
      toast.success("Session created");
      router.push(`/dashboard/interview/${data.interviewId}`);
    },
    onError: (error: Error) => {
      submittingRef.current = false;
      toast.error(error.message);
    },
  });

  const { mutate: parseResume, isPending: isParsePending } = useMutation({
    mutationFn: async (values: { resume: { filename: string; key: string } }) =>
      orpcClient.resume.parse(values),
    onSuccess: ({ text }, { resume }) => {
      if (activeUploadKey.current !== resume.key) return;
      form.setValue("resumeText", text, { shouldValidate: true });
    },
    onError: (_error, { resume }) => {
      if (activeUploadKey.current !== resume.key) return;
      activeUploadKey.current = null;
      setResumeKey(null);
      setResumeFilename(null);
      setUploaderResetKey((prev) => prev + 1);
      form.setError("resumeText", {
        message: "Could not read this resume. Please upload another copy.",
      });
    },
  });

  const isParsing = isParsePending && resumeKey !== null;

  const onSubmit = (values: CreateInterviewInput) => {
    if (submittingRef.current || isCreating || isParsing) return;
    if (
      billingData &&
      !billingData.usage.isUnlimited &&
      (billingData.usage.remaining ?? 0) <= 0
    ) {
      setShowUpgradeDialog(true);
      return;
    }

    const parsedValues = createInterviewSchema.parse(values);
    submittingRef.current = true;
    createInterview({
      ...parsedValues,
      includeDSA:
        parsedValues.type === "TECHNICAL" ? parsedValues.includeDSA : false,
      resumeKey: resumeKey || undefined,
      resumeFilename: resumeFilename || undefined,
      resumeId: resumeId || undefined,
    });
  };

  const onResumeUpload = useCallback(
    (key: string, file: File) => {
      activeUploadKey.current = key;
      setResumeId(null);
      setSelectedLibraryTitle(null);
      form.setValue("resumeText", "");
      form.clearErrors("resumeText");
      setResumeKey(key);
      setResumeFilename(file.name);
      parseResume({ resume: { filename: file.name, key } });
    },
    [form, parseResume],
  );

  const onResumeLibrarySelect = useCallback(
    (selectedResumeId: string, content: string, title: string) => {
      activeUploadKey.current = null;
      setResumeId(selectedResumeId);
      setSelectedLibraryTitle(title);
      setResumeKey(null);
      setResumeFilename(null);
      form.setValue("resumeText", content, { shouldValidate: true });
    },
    [form],
  );

  const onResumeRemove = useCallback(() => {
    activeUploadKey.current = null;
    setResumeKey(null);
    setResumeFilename(null);
    setResumeId(null);
    setSelectedLibraryTitle(null);
    form.setValue("resumeText", "");
    form.clearErrors("resumeText");
  }, [form]);

  const [
    watchType,
    watchIncludeDSA,
    watchJobTitle,
    watchTechStack,
    watchExperience,
    watchCompanyName,
    watchResumeText,
  ] = useWatch({
    control: form.control,
    name: [
      "type",
      "includeDSA",
      "jobTitle",
      "techStack",
      "experienceLevel",
      "companyName",
      "resumeText",
    ],
  });

  useEffect(() => {
    if (watchType !== "TECHNICAL" && watchIncludeDSA) {
      form.setValue("includeDSA", false, { shouldDirty: false });
    }
  }, [watchType, watchIncludeDSA, form]);

  const hasRole =
    (watchJobTitle ?? "").trim().length >= FIELD_LIMITS.jobTitle.min;
  const hasResume =
    (watchResumeText ?? "").trim().length >= FIELD_LIMITS.resumeText.min;
  const resumeLabel = selectedLibraryTitle || resumeFilename;

  const creditsLabel = billingData
    ? billingData.usage.isUnlimited
      ? `${billingData.plan.name} plan · Unlimited loops`
      : `${billingData.usage.remaining ?? 0} of ${billingData.usage.limit ?? 0} loops remaining`
    : null;

  return (
    <div className="flex min-h-full flex-col bg-background">
      <header className="sticky top-0 z-20 flex h-12 shrink-0 items-center gap-3 border-b border-border/60 bg-background/95 px-4 backdrop-blur-sm sm:px-5">
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label="Toggle sidebar"
          className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[7px] text-muted-foreground transition-colors hover:bg-black/[0.045] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:hover:bg-white/[0.07]"
        >
          <RoundedSidebarGlyph />
        </button>

        <Link
          href="/dashboard"
          className="text-[13px] text-muted-foreground transition-colors hover:text-foreground"
        >
          Overview
        </Link>
        <span className="text-[13px] text-muted-foreground/50">/</span>
        <span className="truncate text-[13.5px] font-medium text-foreground">
          New interview
        </span>

        <div className="ms-auto flex items-center gap-2">
          <ModeToggle className="size-8 rounded-[8px] hover:bg-black/[0.045] dark:hover:bg-white/[0.07]" />
        </div>
      </header>

      <div className="mx-auto w-full max-w-[1080px] flex-1 px-5 py-7 sm:px-8 sm:py-8">
        <div className="space-y-1">
          <h1 className="text-[24px] font-medium tracking-[-0.03em] leading-[1.15] text-foreground sm:text-[26px]">
            New interview
          </h1>
          <p className="text-[13.5px] text-muted-foreground">
            Pick a format, name the role, and attach your resume to start.
          </p>
        </div>

        <Form {...form}>
          <form
            onSubmit={(event) => {
              void form.handleSubmit(onSubmit)(event);
            }}
            className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_336px] lg:gap-12"
          >
            {/* Main single-sheet composer — grouped with space, zero outer box soup */}
            <div className="min-w-0 space-y-8">
              <FormatPicker form={form} />
              <RoleDetails form={form} />
              <ResumeSection
                form={form}
                isParsing={isParsing}
                hasValidResume={hasResume}
                uploaderResetKey={uploaderResetKey}
                selectedLibraryTitle={selectedLibraryTitle}
                onUploadComplete={onResumeUpload}
                onLibrarySelect={onResumeLibrarySelect}
                onRemove={onResumeRemove}
              />
              <ContextDisclosure form={form} />
            </div>

            {/* Sticky live voice-room preview + launch checklist + primary CTA */}
            <LoopPreviewRail
              type={watchType}
              includeDSA={Boolean(watchIncludeDSA)}
              jobTitle={watchJobTitle ?? ""}
              techStack={watchTechStack ?? ""}
              experienceLevel={watchExperience}
              companyName={watchCompanyName ?? ""}
              hasRole={hasRole}
              hasResume={hasResume}
              resumeLabel={resumeLabel}
              creditsLabel={creditsLabel}
              isCreating={isCreating}
              isParsing={isParsing}
              canSubmit={hasRole && hasResume}
            />
          </form>
        </Form>
      </div>

      <UpgradePlanDialog
        open={showUpgradeDialog}
        onOpenChange={setShowUpgradeDialog}
        title="Interview limit reached"
        description="You've used all your interview credits for this period."
        detail="Upgrade your plan to keep running mock interviews and scorecards."
        ctaLabel="Open billing"
      />
    </div>
  );
}

function CreateInterviewFallback() {
  return (
    <div className="mx-auto w-full max-w-[1080px] space-y-8 px-5 py-10 sm:px-8">
      <div className="space-y-2">
        <output className="sr-only">Loading interview setup…</output>
        <Skeleton className="h-7 w-44 max-w-full" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_336px]">
        <div className="space-y-6">
          <Skeleton className="h-[116px] rounded-[14px] bg-muted/60" />
          <Skeleton className="h-[140px] rounded-[12px] bg-muted/50" />
          <Skeleton className="h-[96px] rounded-[12px] bg-muted/50" />
        </div>
        <Skeleton className="h-[320px] rounded-[18px] bg-muted/60" />
      </div>
    </div>
  );
}

export default function CreateInterviewPage() {
  return (
    <Suspense fallback={<CreateInterviewFallback />}>
      <CreateInterviewBuilder />
    </Suspense>
  );
}
