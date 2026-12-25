"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import type { UseFormReturn } from "react-hook-form";
import { useWatch } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { FIELD_LIMITS } from "@/lib/zod-schemas/create-interview";
import type { CreateInterviewInput } from "./config";

interface ContextDisclosureProps {
  form: UseFormReturn<CreateInterviewInput>;
}

export function ContextDisclosure({ form }: ContextDisclosureProps) {
  const [companyNameValue, jobDescValue] = useWatch({
    control: form.control,
    name: ["companyName", "jobDescription"],
  });

  const hasContent =
    (companyNameValue ?? "").trim().length > 0 ||
    (jobDescValue ?? "").trim().length > 0;
  const [expanded, setExpanded] = useState(hasContent);

  const companyNameLen = (companyNameValue ?? "").length;
  const jobDescLen = (jobDescValue ?? "").length;
  const showCompanyCount =
    companyNameLen >= Math.floor(FIELD_LIMITS.companyName.max * 0.8);
  const summaryLabel = (companyNameValue ?? "").trim()
    ? `${(companyNameValue ?? "").trim()}${jobDescLen > 0 ? " · JD attached" : ""}`
    : jobDescLen > 0
      ? `JD attached (${jobDescLen.toLocaleString()} chars)`
      : "Optional — tailor to a company or posting";

  return (
    <section
      aria-labelledby="context-toggle"
      className="rounded-[12px] bg-[#f7f7f5] dark:bg-[#141414]"
    >
      <button
        id="context-toggle"
        type="button"
        aria-expanded={expanded}
        aria-controls="context-disclosure-panel"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-[12px] px-4 py-3 text-start transition-colors hover:bg-black/[0.025] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:hover:bg-white/[0.03]"
      >
        <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <span className="shrink-0 text-[13px] font-medium text-foreground">
            Company &amp; job description
          </span>
          <span className="min-w-0 max-w-full truncate text-[12px] text-muted-foreground">
            {summaryLabel}
          </span>
        </span>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform duration-150",
            expanded && "rotate-180",
          )}
          strokeWidth={1.75}
        />
      </button>

      {expanded && (
        <div id="context-disclosure-panel" className="space-y-4 px-4 pt-1 pb-4">
          <FormField
            control={form.control}
            name="companyName"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <FormLabel className="text-[12.5px] font-medium text-foreground">
                    Company
                  </FormLabel>
                  {showCompanyCount && (
                    <span
                      className={cn(
                        "text-[11.5px] tabular-nums",
                        companyNameLen >= FIELD_LIMITS.companyName.max
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-muted-foreground",
                      )}
                    >
                      {companyNameLen}/{FIELD_LIMITS.companyName.max}
                    </span>
                  )}
                </div>
                <FormControl>
                  <Input
                    autoComplete="off"
                    placeholder="Stripe, Linear, Datadog"
                    maxLength={FIELD_LIMITS.companyName.max}
                    className="h-9.5 rounded-[9px] border-black/[0.1] bg-card px-3 text-[13.5px] shadow-none placeholder:text-muted-foreground/65 dark:border-white/[0.12]"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="jobDescription"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <FormLabel className="text-[12.5px] font-medium text-foreground">
                    Job description
                  </FormLabel>
                  <span
                    className={cn(
                      "text-[11.5px] tabular-nums",
                      jobDescLen >= FIELD_LIMITS.jobDescription.max
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-muted-foreground",
                    )}
                  >
                    {jobDescLen.toLocaleString()} /{" "}
                    {FIELD_LIMITS.jobDescription.max.toLocaleString()}
                  </span>
                </div>
                <FormControl>
                  <Textarea
                    placeholder="Paste requirements, responsibilities, or team context..."
                    maxLength={FIELD_LIMITS.jobDescription.max}
                    className="cmdk-scroll min-h-[120px] max-h-[260px] resize-y overflow-y-auto rounded-[9px] border-black/[0.1] bg-card px-3 py-2.5 text-[13px] leading-relaxed shadow-none placeholder:text-muted-foreground/65 dark:border-white/[0.12]"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      )}
    </section>
  );
}
