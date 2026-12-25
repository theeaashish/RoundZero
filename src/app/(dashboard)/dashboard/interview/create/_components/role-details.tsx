"use client";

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
import { cn } from "@/lib/utils";
import { FIELD_LIMITS } from "@/lib/zod-schemas/create-interview";
import {
  type CreateInterviewInput,
  EXPERIENCE_LEVELS,
  ROLE_SUGGESTIONS,
} from "./config";

interface RoleDetailsProps {
  form: UseFormReturn<CreateInterviewInput>;
}

export function RoleDetails({ form }: RoleDetailsProps) {
  const [jobTitleValue, techStackValue] = useWatch({
    control: form.control,
    name: ["jobTitle", "techStack"],
  });
  const jobTitleLen = (jobTitleValue ?? "").length;
  const techStackLen = (techStackValue ?? "").length;
  const showJobTitleCount =
    jobTitleLen >= Math.floor(FIELD_LIMITS.jobTitle.max * 0.8);
  const showTechStackCount =
    techStackLen >= Math.floor(FIELD_LIMITS.techStack.max * 0.8);

  return (
    <section aria-labelledby="role-section-heading" className="space-y-5">
      <h2 id="role-section-heading" className="sr-only">
        Role and experience
      </h2>

      <div className="space-y-2.5">
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_220px]">
          <FormField
            control={form.control}
            name="jobTitle"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <div className="flex items-baseline justify-between gap-2">
                  <FormLabel className="text-[13px] font-medium text-foreground">
                    Target role
                  </FormLabel>
                  {showJobTitleCount && (
                    <span
                      className={cn(
                        "text-[11.5px] tabular-nums",
                        jobTitleLen >= FIELD_LIMITS.jobTitle.max
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-muted-foreground",
                      )}
                    >
                      {jobTitleLen}/{FIELD_LIMITS.jobTitle.max}
                    </span>
                  )}
                </div>
                <FormControl>
                  <Input
                    autoComplete="off"
                    placeholder="Senior Backend Engineer"
                    maxLength={FIELD_LIMITS.jobTitle.max}
                    className="h-10 rounded-[10px] border-black/[0.11] bg-card px-3.5 text-[14px] shadow-none placeholder:text-muted-foreground/65 focus-visible:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring/20 dark:border-white/[0.12]"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="experienceLevel"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <span
                  id="seniority-label"
                  className="block text-[13px] font-medium leading-none text-foreground"
                >
                  Seniority
                </span>
                <FormControl>
                  {/* Concentric control: outer 10px - 4px padding = inner 6px */}
                  <fieldset
                    aria-labelledby="seniority-label"
                    className="m-0 grid h-10 min-w-0 grid-cols-3 gap-0.5 rounded-[10px] border-0 bg-[#f4f4f2] p-1 dark:bg-[#141414]"
                  >
                    <legend className="sr-only">Seniority level</legend>
                    {EXPERIENCE_LEVELS.map((level) => {
                      const selected = field.value === level.value;
                      const inputId = `level-${level.value}`;
                      return (
                        <label
                          key={level.value}
                          htmlFor={inputId}
                          title={`${level.label} (${level.years})`}
                          className={cn(
                            "flex cursor-pointer items-center justify-center rounded-[6px] border border-transparent text-[12.5px] font-medium transition-colors duration-150 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring",
                            selected
                              ? "bg-white text-foreground shadow-[0_0_0_1px_oklch(0_0_0/0.07),0_1px_2px_-1px_oklch(0_0_0/0.05)] dark:bg-[#242424] dark:text-white dark:shadow-[0_0_0_1px_oklch(1_0_0/0.1)]"
                              : "text-muted-foreground hover:text-foreground",
                          )}
                        >
                          <input
                            id={inputId}
                            type="radio"
                            name={field.name}
                            value={level.value}
                            checked={selected}
                            onChange={() => field.onChange(level.value)}
                            className="sr-only"
                          />
                          <span>{level.label}</span>
                          <span className="sr-only"> ({level.years})</span>
                        </label>
                      );
                    })}
                  </fieldset>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Closely grouped role suggestions belonging directly to Target role */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="me-1 text-[11.5px] text-muted-foreground">
            Common:
          </span>
          {ROLE_SUGGESTIONS.map((role) => {
            const active = jobTitleValue === role;
            return (
              <button
                key={role}
                type="button"
                onClick={() =>
                  form.setValue("jobTitle", role, {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
                className={cn(
                  "cursor-pointer rounded-full px-2.5 py-0.5 text-[11.5px] font-medium transition-colors",
                  active
                    ? "bg-foreground text-background dark:bg-white dark:text-neutral-950"
                    : "bg-[#f4f4f2] text-muted-foreground hover:bg-[#eaeae7] hover:text-foreground dark:bg-[#191919] dark:hover:bg-[#242424]",
                )}
              >
                {role}
              </button>
            );
          })}
        </div>
      </div>

      <FormField
        control={form.control}
        name="techStack"
        render={({ field }) => (
          <FormItem className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <FormLabel className="text-[13px] font-medium text-foreground">
                Stack or focus{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </FormLabel>
              {showTechStackCount && (
                <span
                  className={cn(
                    "text-[11.5px] tabular-nums",
                    techStackLen >= FIELD_LIMITS.techStack.max
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-muted-foreground",
                  )}
                >
                  {techStackLen}/{FIELD_LIMITS.techStack.max}
                </span>
              )}
            </div>
            <FormControl>
              <Input
                autoComplete="off"
                placeholder="TypeScript, Postgres, Redis, distributed queues"
                maxLength={FIELD_LIMITS.techStack.max}
                className="h-10 rounded-[10px] border-black/[0.11] bg-card px-3.5 text-[14px] shadow-none placeholder:text-muted-foreground/65 focus-visible:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring/20 dark:border-white/[0.12]"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </section>
  );
}
